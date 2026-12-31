import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });
    const service = getSupabaseServiceClient();

    const { data: exams, error } = await service
      .from('exams')
      .select(
        `
        id,
        name,
        slug,
        exam_templates (
          id,
          version,
          status,
          total_duration_sec,
          sectional_time_lock,
          allow_section_switch,
          calculator_enabled,
          instructions_md,
          rules_md,
          exam_sections (
            id,
            name,
            slug,
            order_index,
            duration_sec,
            question_count,
            attempt_any_n
          )
        )
      `
      )
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ exams: exams ?? [] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
