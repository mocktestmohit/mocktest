import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { createSessionForEmail, setStudentSessionCookies } from '@/lib/student-auth';
import { getOtpStore } from '@/app/api/otp/send/route';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      mobile,
      otp,
      email,
      city,
      state,
      targetExamSlug,
      dob,
      counsellingConsent,
      parentConsentConfirmed,
      consentText,
      consentVersion = 'v1.0',
    } = body;

    if (!name || !mobile || !email || !city || !state || !dob) {
      return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 });
    }

    const cleanMobile = String(mobile).replace(/\D/g, '').slice(-10);
    if (cleanMobile.length !== 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const service = getSupabaseServiceClient();

    // Verify OTP using the in-memory OTP store
    if (!otp) {
      return NextResponse.json({ error: 'Mobile OTP verification is required.' }, { status: 400 });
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

    // Check age / minor status
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    const isMinor = age < 18;

    if (isMinor && !parentConsentConfirmed) {
      return NextResponse.json(
        { error: 'Parent/guardian consent is required for students under 18.' },
        { status: 400 }
      );
    }

    // Resolve target exam
    let targetExamId: string | null = null;
    if (targetExamSlug) {
      const { data: examRow } = await service
        .from('exams')
        .select('id')
        .eq('slug', targetExamSlug)
        .maybeSingle();
      targetExamId = examRow?.id ?? null;
    }

    // Create or find Supabase Auth user
    let authUserId: string | null = null;
    const { data: existingProfile } = await service
      .from('student_profiles')
      .select('id')
      .eq('mobile', cleanMobile)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: 'An account with this mobile number already exists. Please log in.' },
        { status: 409 }
      );
    }

    const { data: createdUser, error: createUserErr } = await service.auth.admin.createUser({
      email: String(email).trim().toLowerCase(),
      email_confirm: true,
      user_metadata: { name, mobile: cleanMobile },
    });

    if (createUserErr) {
      // If email already exists in auth.users, look it up
      const { data: listData } = await service.auth.admin.listUsers();
      const matched = listData?.users?.find(
        (u) => u.email?.toLowerCase() === String(email).trim().toLowerCase()
      );
      if (!matched) {
        return NextResponse.json({ error: createUserErr.message }, { status: 400 });
      }
      authUserId = matched.id;
    } else {
      authUserId = createdUser.user.id;
    }

    const now = new Date().toISOString();

    // Save every registration as a lead
    const { data: leadRow, error: leadErr } = await service
      .from('leads')
      .upsert(
        {
          name,
          mobile: cleanMobile,
          mobile_verified_at: now,
          email: String(email).trim().toLowerCase(),
          city,
          state,
          target_exam_id: targetExamId,
          dob,
          is_minor: isMinor,
          parent_consent_at: isMinor ? now : null,
          counselling_consent: Boolean(counsellingConsent),
          consent_text:
            consentText ||
            'I agree to the Terms & Conditions, Privacy Policy, and counselling communications.',
          consent_version: consentVersion,
          consent_timestamp: now,
          auth_user_id: authUserId,
        },
        { onConflict: 'mobile' }
      )
      .select('id')
      .single();

    if (leadErr) {
      return NextResponse.json({ error: leadErr.message }, { status: 500 });
    }

    // Create student profile
    const { error: profileErr } = await service.from('student_profiles').insert({
      id: authUserId,
      lead_id: leadRow.id,
      name,
      mobile: cleanMobile,
      mobile_verified_at: now,
      email: String(email).trim().toLowerCase(),
      city,
      state,
      target_exam_id: targetExamId,
      dob,
      is_minor: isMinor,
      parent_consent_at: isMinor ? now : null,
      counselling_consent: Boolean(counsellingConsent),
      consent_version: consentVersion,
    });

    if (profileErr) {
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    // Create session & set cookies
    const session = await createSessionForEmail(String(email).trim().toLowerCase());
    await setStudentSessionCookies(session.access_token, session.refresh_token);

    return NextResponse.json({ ok: true, userId: authUserId, leadId: leadRow.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Registration failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
