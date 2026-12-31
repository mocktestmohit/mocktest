import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const body = await req.json();
    const { exam_id, template_id, title, is_free } = body;

    if (!exam_id || !template_id || !title) {
      return NextResponse.json(
        { error: 'exam_id, template_id, and title are required' },
        { status: 400 }
      );
    }

    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString(36);

    const service = getSupabaseServiceClient();
    const { data, error } = await service
      .from('mock_tests')
      .insert({
        exam_id,
        template_id,
        title,
        slug,
        is_free: Boolean(is_free),
        is_published: false,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mockTest: data }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
