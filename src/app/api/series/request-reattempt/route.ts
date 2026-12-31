import { NextRequest, NextResponse } from 'next/server';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { seriesId, mockTestId, reason } = await req.json();
  if (!seriesId || !mockTestId) {
    return NextResponse.json({ error: 'seriesId and mockTestId are required' }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  const { data: enrolment } = await service
    .from('student_enrolments')
    .select('id')
    .eq('student_id', session.userId)
    .eq('series_id', seriesId)
    .eq('status', 'ACTIVE')
    .maybeSingle();

  if (!enrolment) {
    return NextResponse.json({ error: 'Active enrolment not found' }, { status: 404 });
  }

  const { data: existing } = await service
    .from('reattempt_requests')
    .select('id')
    .eq('student_id', session.userId)
    .eq('enrolment_id', enrolment.id)
    .eq('mock_test_id', mockTestId)
    .eq('status', 'PENDING')
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: 'A re-attempt request is already pending.' }, { status: 409 });
  }

  const { error } = await service.from('reattempt_requests').insert({
    student_id: session.userId,
    enrolment_id: enrolment.id,
    mock_test_id: mockTestId,
    reason: reason || 'Requesting re-attempt after cancelled session',
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
