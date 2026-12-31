import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const STUDENT_ACCESS_COOKIE = 'student_access_token';
export const STUDENT_REFRESH_COOKIE = 'student_refresh_token';

export interface StudentProfile {
  id: string;
  lead_id: string | null;
  name: string;
  mobile: string;
  mobile_verified_at: string | null;
  email: string;
  city: string;
  state: string;
  target_exam_id: string | null;
  dob: string;
  is_minor: boolean;
  parent_consent_at: string | null;
  counselling_consent: boolean;
  consent_version: string;
  consent_withdrawn_at: string | null;
  deletion_requested_at: string | null;
  created_at: string;
}

export async function getStudentSupabaseClient() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(STUDENT_ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(STUDENT_REFRESH_COOKIE)?.value;

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
  });

  if (accessToken && refreshToken) {
    await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  return client;
}

export async function getStudentSession(): Promise<{
  userId: string;
  profile: StudentProfile;
} | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(STUDENT_ACCESS_COOKIE)?.value;
  if (!accessToken) return null;

  const service = getSupabaseServiceClient();
  const { data: userData, error } = await service.auth.getUser(accessToken);
  if (error || !userData?.user) return null;

  const { data: profile } = await service
    .from('student_profiles')
    .select('*')
    .eq('id', userData.user.id)
    .maybeSingle();

  if (!profile) return null;
  return { userId: userData.user.id, profile: profile as StudentProfile };
}

export async function setStudentSessionCookies(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === 'production';
  cookieStore.set(STUDENT_ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  cookieStore.set(STUDENT_REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearStudentSessionCookies() {
  const cookieStore = await cookies();
  cookieStore.delete(STUDENT_ACCESS_COOKIE);
  cookieStore.delete(STUDENT_REFRESH_COOKIE);
}

/**
 * Generates a Supabase Auth session for a given user email using admin magic link + verifyOtp.
 */
export async function createSessionForEmail(email: string) {
  const service = getSupabaseServiceClient();
  const { data: linkData, error: linkErr } = await service.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });
  if (linkErr || !linkData?.properties?.hashed_token) {
    throw new Error(linkErr?.message || 'Failed to generate auth session');
  }

  const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: verifyData, error: verifyErr } = await anonClient.auth.verifyOtp({
    token_hash: linkData.properties.hashed_token,
    type: 'magiclink',
  });
  if (verifyErr || !verifyData.session) {
    throw new Error(verifyErr?.message || 'Failed to verify auth session');
  }

  return verifyData.session;
}
