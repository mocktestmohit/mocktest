import { NextRequest, NextResponse } from 'next/server';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { seriesId } = await req.json();
  if (!seriesId) {
    return NextResponse.json({ error: 'seriesId is required' }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  const { data: series } = await service
    .from('test_series')
    .select('id, is_free, is_published, validity_days')
    .eq('id', seriesId)
    .maybeSingle();

  if (!series || !series.is_published) {
    return NextResponse.json({ error: 'Test series not found' }, { status: 404 });
  }

  if (!series.is_free) {
    return NextResponse.json({ error: 'This series requires payment' }, { status: 400 });
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (series.validity_days || 365));

  const { data: enrolment, error } = await service
    .from('student_enrolments')
    .upsert(
      {
        student_id: session.userId,
        series_id: series.id,
        price_paid_paise: 0,
        expires_at: expiresAt.toISOString(),
        status: 'ACTIVE',
      },
      { onConflict: 'student_id,series_id' }
    )
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, enrolment });
}
