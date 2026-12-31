import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const { id: mockTestId } = await context.params;
    const service = getSupabaseServiceClient();

    const { data: mockTest } = await service
      .from('mock_tests')
      .select('id, exam_id, template_id')
      .eq('id', mockTestId)
      .single();

    if (!mockTest) {
      return NextResponse.json(
        { error: 'Mock test not found' },
        { status: 404 }
      );
    }

    const { data: drafts } = await service
      .from('draft_questions')
      .select('*, draft_passages(*)')
      .eq('mock_test_id', mockTestId)
      .order('order_index', { ascending: true });

    if (!drafts || drafts.length === 0) {
      return NextResponse.json(
        { error: 'No draft questions to publish' },
        { status: 400 }
      );
    }

    const { data: sections } = await service
      .from('exam_sections')
      .select('id, name')
      .eq('template_id', mockTest.template_id)
      .order('order_index', { ascending: true });

    const defaultSectionId = sections?.[0]?.id;
    if (!defaultSectionId) {
      return NextResponse.json(
        { error: 'Exam template has no sections configured' },
        { status: 400 }
      );
    }

    // Clear existing published links if re-publishing
    await service
      .from('mock_questions')
      .delete()
      .eq('mock_test_id', mockTestId);

    // Map draft_passage_id -> live passage_id
    const passageIdMap = new Map<string, string>();
    for (const d of drafts) {
      if (d.draft_passage_id && !passageIdMap.has(d.draft_passage_id)) {
        const dp = d.draft_passages as {
          title?: string;
          content_md: string;
          image_url?: string;
        } | null;
        if (dp) {
          const { data: livePassage } = await service
            .from('passages')
            .insert({
              title: dp.title ?? null,
              content_md: dp.content_md,
              image_url: dp.image_url ?? null,
            })
            .select('id')
            .single();
          if (livePassage) {
            passageIdMap.set(d.draft_passage_id, livePassage.id);
          }
        }
      }
    }

    for (let i = 0; i < drafts.length; i++) {
      const d = drafts[i];
      const sectionId = d.section_id ?? defaultSectionId;

      const { data: liveQuestion, error: qErr } = await service
        .from('questions')
        .insert({
          exam_id: mockTest.exam_id,
          section_id: sectionId,
          type: d.type,
          passage_id: d.draft_passage_id
            ? passageIdMap.get(d.draft_passage_id) ?? null
            : null,
          prompt_md: d.prompt_md,
          image_url: d.prompt_image_url ?? null,
          options_json: d.options_json ?? null,
          correct_answer_json: d.correct_answer_json ?? {},
          explanation_md: d.explanation_md ?? null,
          marks_positive: d.marks_positive,
          marks_negative: d.marks_negative,
        })
        .select('id')
        .single();

      if (qErr || !liveQuestion) {
        return NextResponse.json(
          { error: qErr?.message ?? 'Failed to publish question' },
          { status: 500 }
        );
      }

      await service.from('mock_questions').insert({
        mock_test_id: mockTestId,
        section_id: sectionId,
        question_id: liveQuestion.id,
        order_index: i,
      });
    }

    await service
      .from('mock_tests')
      .update({ is_published: true })
      .eq('id', mockTestId);

    return NextResponse.json({ ok: true, publishedCount: drafts.length });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
