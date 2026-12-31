import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { createSessionForEmail, setStudentSessionCookies } from '@/lib/student-auth';
import { getOtpStore } from '@/app/api/otp/send/route';

export async function POST(req: NextRequest) {
  try {
    const { mobile, otp } = await req.json();
    const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10 || !otp) {
      return NextResponse.json({ error: 'Mobile number and OTP are required.' }, { status: 400 });
    }

    const otpRecord = getOtpStore().get(cleanMobile);
    if (!otpRecord || Date.now() > otpRecord.expiresAt) {
      return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
    }
    if (otpRecord.code !== String(otp).trim()) {
      otpRecord.attempts += 1;
      return NextResponse.json({ error: 'Incorrect OTP.' }, { status: 400 });
    }
    getOtpStore().delete(cleanMobile);

    const service = getSupabaseServiceClient();

    const { data: profile } = await service
      .from('student_profiles')
      .select('id, email, name')
      .eq('mobile', cleanMobile)
      .maybeSingle();

    if (!profile) {
      return NextResponse.json(
        { error: 'No account found for this mobile number. Please register first.', needsRegistration: true },
        { status: 404 }
      );
    }

    const session = await createSessionForEmail(profile.email);
    await setStudentSessionCookies(session.access_token, session.refresh_token);

    return NextResponse.json({ ok: true, userId: profile.id, name: profile.name });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
