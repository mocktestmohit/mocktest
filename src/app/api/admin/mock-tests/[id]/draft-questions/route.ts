import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET(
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
      .select('id, title, exam_id, template_id, is_free, is_published')
      .eq('id', mockTestId)
      .single();

    if (!mockTest) {
      return NextResponse.json(
        { error: 'Mock test not found' },
        { status: 404 }
      );
    }

    const [{ data: questions }, { data: sections }, { data: job }] =
      await Promise.all([
        service
          .from('draft_questions')
          .select('*, draft_passages(*)')
          .eq('mock_test_id', mockTestId)
          .order('order_index', { ascending: true }),
        service
          .from('exam_sections')
          .select('id, name, slug, order_index')
          .eq('template_id', mockTest.template_id)
          .order('order_index', { ascending: true }),
        service
          .from('pdf_extraction_jobs')
          .select('*')
          .eq('mock_test_id', mockTestId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

    let pdfSignedUrl: string | null = null;
    if (job?.question_pdf_path) {
      const { data: signed } = await service.storage
        .from('admin-pdfs')
        .createSignedUrl(job.question_pdf_path, 3600);
      pdfSignedUrl = signed?.signedUrl ?? null;
    }

    return NextResponse.json({
      mockTest,
      questions: questions ?? [],
      sections: sections ?? [],
      job,
      pdfSignedUrl,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const { id: mockTestId } = await context.params;
    const { jobId, questionNumber, orderIndex } = await req.json();

    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from('draft_questions')
      .insert({
        job_id: jobId,
        mock_test_id: mockTestId,
        question_number: questionNumber ?? 1,
        type: 'SINGLE_CORRECT',
        prompt_md: '',
        options_json: [
          { key: 'A', text_md: '' },
          { key: 'B', text_md: '' },
          { key: 'C', text_md: '' },
          { key: 'D', text_md: '' },
        ],
        order_index: orderIndex ?? 0,
        flags: ['MISSING_ANSWER'],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ question: data }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const body = await req.json();
    const { questionId, updates } = body;

    if (!questionId || !updates) {
      return NextResponse.json(
        { error: 'questionId and updates are required' },
        { status: 400 }
      );
    }

    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from('draft_questions')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', questionId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ question: data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const { searchParams } = new URL(req.url);
    const questionId = searchParams.get('questionId');

    if (!questionId) {
      return NextResponse.json(
        { error: 'questionId is required' },
        { status: 400 }
      );
    }

    const service = getSupabaseServiceClient();
    const { error } = await service
      .from('draft_questions')
      .delete()
      .eq('id', questionId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
