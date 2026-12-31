import { NextResponse } from 'next/server';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { getSeriesAccessForStudent } from '@/lib/series-access';

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const service = getSupabaseServiceClient();

  const { data: enrolments } = await service
    .from('student_enrolments')
    .select('id, series_id, price_paid_paise, enrolled_at, expires_at, status')
    .eq('student_id', session.userId)
    .order('enrolled_at', { ascending: false });

  const seriesDetails = await Promise.all(
    (enrolments || []).map(async (enr) => {
      const access = await getSeriesAccessForStudent(session.userId, enr.series_id);
      return {
        enrolmentId: enr.id,
        seriesId: enr.series_id,
        title: access?.series.title || 'Test Series',
        slug: access?.series.slug || '',
        isFree: access?.series.is_free ?? true,
        pricePaidPaise: enr.price_paid_paise,
        expiresAt: enr.expires_at,
        status: enr.status,
        mocks: access?.mocks || [],
      };
    })
  );

  const { data: attempts } = await service
    .from('test_attempts')
    .select('id, mock_test_id, status, is_practice, started_at, submitted_at, total_score, max_score, accuracy_pct, rank, time_taken_sec, mock_tests(title, slug)')
    .eq('student_id', session.userId)
    .in('status', ['SUBMITTED', 'EXPIRED'])
    .order('started_at', { ascending: true });

  const { data: orders } = await service
    .from('orders')
    .select('id, series_id, final_amount_paise, status, invoice_number, paid_at, created_at, test_series(title)')
    .eq('student_id', session.userId)
    .order('created_at', { ascending: false });

  return NextResponse.json({
    profile: session.profile,
    series: seriesDetails,
    attempts: attempts || [],
    orders: orders || [],
  });
}
