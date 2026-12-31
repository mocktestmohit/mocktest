import { getSupabaseServiceClient } from '@/lib/supabase/server';

interface ExtractedPassage {
  passage_key: string;
  title?: string | null;
  content_md: string;
  source_page?: number | null;
}

interface ExtractedOption {
  key: string;
  text_md: string;
}

interface ExtractedQuestion {
  question_number: number;
  section_name?: string | null;
  type: 'SINGLE_CORRECT' | 'MULTIPLE_CORRECT' | 'NUMERICAL';
  passage_key?: string | null;
  prompt_md: string;
  options?: ExtractedOption[] | null;
  correct_answer?: unknown;
  explanation_md?: string | null;
  marks_positive?: number | null;
  marks_negative?: number | null;
  source_page?: number | null;
  flags?: string[];
}

interface GeminiExtractionResult {
  total_pages?: number;
  passages?: ExtractedPassage[];
  questions?: ExtractedQuestion[];
}

const EXTRACTION_PROMPT = `You are an expert exam-paper digitizer. Read the attached PDF(s) carefully, including any scanned pages.
If two PDFs are attached, the first is the Question Paper and the second is the Answer/Solution PDF; match answers and solutions by question_number.

Return ONLY valid JSON matching this exact schema:
{
  "total_pages": number,
  "passages": [
    {
      "passage_key": "P1",
      "title": "optional title or null",
      "content_md": "passage text with LaTeX and Markdown tables",
      "source_page": 1
    }
  ],
  "questions": [
    {
      "question_number": 1,
      "section_name": "Physics",
      "type": "SINGLE_CORRECT" | "MULTIPLE_CORRECT" | "NUMERICAL",
      "passage_key": "P1 or null",
      "prompt_md": "question text with $...$ or $$...$$ LaTeX and Markdown tables",
      "options": [{"key": "A", "text_md": "..."}, {"key": "B", "text_md": "..."}],
      "correct_answer": ["A"] or {"value": 42} or null,
      "explanation_md": "solution text or null",
      "marks_positive": 4,
      "marks_negative": 1,
      "source_page": 1,
      "flags": []
    }
  ]
}

CRITICAL RULES:
1. Keep all math equations as LaTeX ($...$ inline, $$...$$ block) and preserve tables as Markdown tables.
2. NEVER invent, guess, or solve missing content. If an answer, option, or solution is missing or unclear, leave it null and add the appropriate flag to "flags":
   - "MISSING_ANSWER"
   - "MISSING_OPTIONS" (for non-numerical questions missing options)
   - "UNCLEAR_CONTENT"
3. Link passage / data-interpretation sets to all their questions using the same "passage_key".`;

async function downloadPdfBase64(path: string): Promise<string> {
  const service = getSupabaseServiceClient();
  const { data, error } = await service.storage
    .from('admin-pdfs')
    .download(path);

  if (error || !data) {
    throw new Error(`Failed to download PDF (${path}): ${error?.message}`);
  }

  const arrayBuffer = await data.arrayBuffer();
  return Buffer.from(arrayBuffer).toString('base64');
}

export async function runExtractionJob(jobId: string): Promise<void> {
  const service = getSupabaseServiceClient();

  const { data: job, error: jobErr } = await service
    .from('pdf_extraction_jobs')
    .select('*')
    .eq('id', jobId)
    .single();

  if (jobErr || !job) {
    throw new Error('Extraction job not found');
  }

  await service
    .from('pdf_extraction_jobs')
    .update({
      status: 'PROCESSING',
      started_at: new Date().toISOString(),
      progress_pct: 10,
      error_message: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId);

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment');
    }

    const parts: Array<Record<string, unknown>> = [];
    const qBase64 = await downloadPdfBase64(job.question_pdf_path);
    parts.push({
      inline_data: { mime_type: 'application/pdf', data: qBase64 },
    });

    if (job.solution_pdf_path) {
      const sBase64 = await downloadPdfBase64(job.solution_pdf_path);
      parts.push({
        inline_data: { mime_type: 'application/pdf', data: sBase64 },
      });
    }

    parts.push({ text: EXTRACTION_PROMPT });

    await service
      .from('pdf_extraction_jobs')
      .update({ progress_pct: 35, updated_at: new Date().toISOString() })
      .eq('id', jobId);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            response_mime_type: 'application/json',
            temperature: 0.1,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errText}`);
    }

    const geminiJson = await response.json();
    const rawText =
      geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const parsed: GeminiExtractionResult = JSON.parse(rawText);

    await service
      .from('pdf_extraction_jobs')
      .update({
        progress_pct: 75,
        total_pages: parsed.total_pages ?? 0,
        processed_pages: parsed.total_pages ?? 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId);

    // Clear previous drafts if retrying
    await service.from('draft_questions').delete().eq('job_id', jobId);
    await service.from('draft_passages').delete().eq('job_id', jobId);

    // Insert passages
    const passageMap = new Map<string, string>();
    if (parsed.passages && parsed.passages.length > 0) {
      for (const p of parsed.passages) {
        const { data: insertedPassage } = await service
          .from('draft_passages')
          .insert({
            job_id: jobId,
            passage_key: p.passage_key,
            title: p.title ?? null,
            content_md: p.content_md,
            source_page: p.source_page ?? 1,
          })
          .select('id')
          .single();

        if (insertedPassage) {
          passageMap.set(p.passage_key, insertedPassage.id);
        }
      }
    }

    // Detect duplicate question numbers
    const questions = parsed.questions ?? [];
    const numberCounts = new Map<number, number>();
    for (const q of questions) {
      numberCounts.set(
        q.question_number,
        (numberCounts.get(q.question_number) ?? 0) + 1
      );
    }

    if (questions.length > 0) {
      const rows = questions.map((q, idx) => {
        const flags = new Set<string>(q.flags ?? []);
        if (q.correct_answer === null || q.correct_answer === undefined) {
          flags.add('MISSING_ANSWER');
        }
        if (
          q.type !== 'NUMERICAL' &&
          (!q.options || q.options.length === 0)
        ) {
          flags.add('MISSING_OPTIONS');
        }
        if ((numberCounts.get(q.question_number) ?? 0) > 1) {
          flags.add('DUPLICATE_NUMBER');
        }

        return {
          job_id: jobId,
          mock_test_id: job.mock_test_id,
          question_number: q.question_number,
          section_name: q.section_name ?? null,
          type: q.type ?? 'SINGLE_CORRECT',
          draft_passage_id: q.passage_key
            ? passageMap.get(q.passage_key) ?? null
            : null,
          prompt_md: q.prompt_md ?? '',
          options_json: q.options ?? null,
          correct_answer_json: q.correct_answer ?? null,
          explanation_md: q.explanation_md ?? null,
          marks_positive: q.marks_positive ?? 4,
          marks_negative: q.marks_negative ?? 1,
          source_page: q.source_page ?? 1,
          order_index: idx,
          flags: Array.from(flags),
        };
      });

      const { error: insertErr } = await service
        .from('draft_questions')
        .insert(rows);

      if (insertErr) {
        throw new Error(`Failed to save draft questions: ${insertErr.message}`);
      }
    }

    await service
      .from('pdf_extraction_jobs')
      .update({
        status: 'COMPLETED',
        progress_pct: 100,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Extraction failed';
    await service
      .from('pdf_extraction_jobs')
      .update({
        status: 'FAILED',
        error_message: message,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId);
  }
}
