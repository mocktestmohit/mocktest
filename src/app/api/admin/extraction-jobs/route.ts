import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { runExtractionJob } from '@/lib/gemini-pdf-extractor';

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const { mockTestId, questionPdfPath, solutionPdfPath } = await req.json();

    if (!mockTestId || !questionPdfPath) {
      return NextResponse.json(
        { error: 'mockTestId and questionPdfPath are required' },
        { status: 400 }
      );
    }

    const service = getSupabaseServiceClient();
    const { data: job, error } = await service
      .from('pdf_extraction_jobs')
      .insert({
        mock_test_id: mockTestId,
        created_by: session.admin.id,
        question_pdf_path: questionPdfPath,
        solution_pdf_path: solutionPdfPath ?? null,
        status: 'PENDING',
        progress_pct: 0,
      })
      .select()
      .single();

    if (error || !job) {
      return NextResponse.json(
        { error: error?.message ?? 'Failed to create job' },
        { status: 500 }
      );
    }

    // Trigger background extraction
    void runExtractionJob(job.id);

    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('jobId');
    const mockTestId = searchParams.get('mockTestId');

    const service = getSupabaseServiceClient();
    if (jobId) {
      const { data, error } = await service
        .from('pdf_extraction_jobs')
        .select('*')
        .eq('id', jobId)
        .single();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      return NextResponse.json({ job: data });
    }

    if (mockTestId) {
      const { data, error } = await service
        .from('pdf_extraction_jobs')
        .select('*')
        .eq('mock_test_id', mockTestId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ job: data });
    }

    return NextResponse.json(
      { error: 'jobId or mockTestId is required' },
      { status: 400 }
    );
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
    const { jobId } = await req.json();
    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
    }

    const service = getSupabaseServiceClient();
    const { data: job, error } = await service
      .from('pdf_extraction_jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (error || !job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (job.retry_count >= job.max_retries) {
      return NextResponse.json(
        { error: 'Maximum retry limit reached' },
        { status: 400 }
      );
    }

    await service
      .from('pdf_extraction_jobs')
      .update({
        retry_count: job.retry_count + 1,
        status: 'PENDING',
        progress_pct: 0,
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', jobId);

    void runExtractionJob(jobId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
