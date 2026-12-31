import { NextRequest, NextResponse } from 'next/server';
import { getStudentSession } from '@/lib/student-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function PATCH(req: NextRequest) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { name, city, state, counsellingConsent } = await req.json();
  const service = getSupabaseServiceClient();

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (name) updates.name = name;
  if (city) updates.city = city;
  if (state) updates.state = state;
  if (typeof counsellingConsent === 'boolean') {
    updates.counselling_consent = counsellingConsent;
    updates.consent_withdrawn_at = counsellingConsent ? null : new Date().toISOString();
  }

  const { error } = await service
    .from('student_profiles')
    .update(updates)
    .eq('id', session.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function POST(req: NextRequest) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { action } = await req.json();
  if (action !== 'REQUEST_DELETION') {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const service = getSupabaseServiceClient();

  await service
    .from('student_profiles')
    .update({ deletion_requested_at: now, updated_at: now })
    .eq('id', session.userId);

  if (session.profile.lead_id) {
    await service
      .from('leads')
      .update({ deletion_requested_at: now })
      .eq('id', session.profile.lead_id);
  }

  return NextResponse.json({ ok: true, deletionRequestedAt: now });
}
