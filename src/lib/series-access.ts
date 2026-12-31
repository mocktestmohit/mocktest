import { getSupabaseServiceClient } from '@/lib/supabase/server';

export type MockAccessStatus =
  | 'LOCKED'
  | 'AVAILABLE'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REATTEMPT_REQUESTED';

export interface SeriesMockState {
  mockTestId: string;
  slug: string;
  title: string;
  sequenceOrder: number;
  status: MockAccessStatus;
  lockedReason?: string;
  activeAttemptId?: string;
  latestCompletedAttemptId?: string;
  latestScore?: number | null;
  maxScore?: number | null;
  canPractice: boolean;
  canRequestReattempt: boolean;
}

export async function getSeriesAccessForStudent(studentId: string, seriesId: string) {
  const service = getSupabaseServiceClient();

  const { data: series } = await service
    .from('test_series')
    .select('id, title, slug, is_free, validity_days, default_max_reattempts')
    .eq('id', seriesId)
    .maybeSingle();

  if (!series) return null;

  const { data: enrolment } = await service
    .from('student_enrolments')
    .select('*')
    .eq('student_id', studentId)
    .eq('series_id', seriesId)
    .eq('status', 'ACTIVE')
    .maybeSingle();

  const isEnrolled =
    Boolean(enrolment) &&
    (!enrolment.expires_at || new Date(enrolment.expires_at) > new Date());

  const { data: seriesMocks } = await service
    .from('test_series_mocks')
    .select('sequence_order, mock_test_id, mock_tests(id, title, slug)')
    .eq('series_id', seriesId)
    .order('sequence_order', { ascending: true });

  const mockIds = (seriesMocks || []).map((m) => m.mock_test_id);

  const { data: attempts } = mockIds.length
    ? await service
        .from('test_attempts')
        .select('id, mock_test_id, status, is_practice, total_score, max_score, server_end_at, started_at')
        .eq('student_id', studentId)
        .in('mock_test_id', mockIds)
        .order('started_at', { ascending: false })
    : { data: [] };

  const { data: reattemptReqs } = enrolment
    ? await service
        .from('reattempt_requests')
        .select('mock_test_id, status')
        .eq('student_id', studentId)
        .eq('enrolment_id', enrolment.id)
    : { data: [] };

  let prevCompleted = true;
  let prevMockLabel = '';

  const mocks: SeriesMockState[] = (seriesMocks || []).map((row) => {
    const mt = Array.isArray(row.mock_tests) ? row.mock_tests[0] : row.mock_tests;
    const mockAttempts = (attempts || []).filter((a) => a.mock_test_id === row.mock_test_id);
    const nonPracticeAttempts = mockAttempts.filter((a) => !a.is_practice);

    const activeAttempt = mockAttempts.find(
      (a) => a.status === 'IN_PROGRESS' && new Date(a.server_end_at) > new Date()
    );
    const completedAttempt = nonPracticeAttempts.find(
      (a) => a.status === 'SUBMITTED' || a.status === 'EXPIRED'
    );
    const cancelledCount = nonPracticeAttempts.filter((a) => a.status === 'CANCELLED').length;

    const approvedExtra = (reattemptReqs || []).filter(
      (r) => r.mock_test_id === row.mock_test_id && r.status === 'APPROVED'
    ).length;
    const pendingReq = (reattemptReqs || []).some(
      (r) => r.mock_test_id === row.mock_test_id && r.status === 'PENDING'
    );

    const maxAllowedCancels = (series.default_max_reattempts ?? 1) + approvedExtra;

    let status: MockAccessStatus = 'LOCKED';
    let lockedReason: string | undefined;
    let canRequestReattempt = false;

    if (!isEnrolled) {
      status = 'LOCKED';
      lockedReason = 'Enrol in this series to unlock';
    } else if (activeAttempt) {
      status = 'IN_PROGRESS';
    } else if (completedAttempt) {
      status = 'COMPLETED';
    } else if (!prevCompleted) {
      status = 'LOCKED';
      lockedReason = `Complete ${prevMockLabel || `Mock ${row.sequence_order - 1}`} to unlock`;
    } else if (cancelledCount > 0 && cancelledCount > maxAllowedCancels) {
      status = pendingReq ? 'REATTEMPT_REQUESTED' : 'CANCELLED';
      canRequestReattempt = !pendingReq;
    } else {
      status = 'AVAILABLE';
    }

    prevCompleted = Boolean(completedAttempt);
    prevMockLabel = `Mock ${row.sequence_order}`;

    return {
      mockTestId: row.mock_test_id,
      slug: mt?.slug || '',
      title: mt?.title || `Mock ${row.sequence_order}`,
      sequenceOrder: row.sequence_order,
      status,
      lockedReason,
      activeAttemptId: activeAttempt?.id,
      latestCompletedAttemptId: completedAttempt?.id,
      latestScore: completedAttempt?.total_score ?? null,
      maxScore: completedAttempt?.max_score ?? null,
      canPractice: Boolean(completedAttempt),
      canRequestReattempt,
    };
  });

  return { series, isEnrolled, enrolment, mocks };
}
