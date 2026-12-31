import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET() {
  const service = getSupabaseServiceClient();

  const [{ data: students }, { data: orders }, { data: reattemptRequests }, { data: auditLogs }] =
    await Promise.all([
      service
        .from('student_profiles')
        .select('id, name, mobile, email, city, state, is_minor, created_at')
        .order('created_at', { ascending: false })
        .limit(100),
      service
        .from('orders')
        .select('id, student_id, series_id, final_amount_paise, status, invoice_number, created_at')
        .order('created_at', { ascending: false })
        .limit(100),
      service
        .from('reattempt_requests')
        .select('*, student_profiles(name, mobile), mock_tests(title)')
        .eq('status', 'PENDING')
        .order('created_at', { ascending: false }),
      service
        .from('admin_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

  return NextResponse.json({
    students: students || [],
    orders: orders || [],
    reattemptRequests: reattemptRequests || [],
    auditLogs: auditLogs || [],
  });
}

export async function POST(req: NextRequest) {
  const { action, studentId, seriesId, requestId, adminId = null } = await req.json();
  const service = getSupabaseServiceClient();

  if (action === 'GRANT_ACCESS') {
    if (!studentId || !seriesId) {
      return NextResponse.json({ error: 'studentId and seriesId required' }, { status: 400 });
    }
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 365);

    const { data: enrolment, error } = await service
      .from('student_enrolments')
      .upsert(
        {
          student_id: studentId,
          series_id: seriesId,
          price_paid_paise: 0,
          expires_at: expiresAt.toISOString(),
          status: 'ACTIVE',
        },
        { onConflict: 'student_id,series_id' }
      )
      .select('id')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await service.from('admin_audit_logs').insert({
      admin_id: adminId,
      action: 'GRANT_SERIES_ACCESS',
      target_type: 'student_enrolments',
      target_id: enrolment.id,
      details_json: { studentId, seriesId },
    });

    return NextResponse.json({ ok: true });
  }

  if (action === 'APPROVE_REATTEMPT' || action === 'REJECT_REATTEMPT') {
    if (!requestId) {
      return NextResponse.json({ error: 'requestId required' }, { status: 400 });
    }
    const newStatus = action === 'APPROVE_REATTEMPT' ? 'APPROVED' : 'REJECTED';

    await service
      .from('reattempt_requests')
      .update({
        status: newStatus,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    await service.from('admin_audit_logs').insert({
      admin_id: adminId,
      action,
      target_type: 'reattempt_requests',
      target_id: requestId,
      details_json: { status: newStatus },
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
}
