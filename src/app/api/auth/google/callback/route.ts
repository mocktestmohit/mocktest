import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getSupabaseServiceClient } from '@/lib/supabase/server';
import { setStudentSessionCookies } from '@/lib/student-auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const redirect = req.nextUrl.searchParams.get('redirect') || '/dashboard';
  const origin = req.nextUrl.origin;

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data.session || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=oauth_exchange_failed`);
  }

  const service = getSupabaseServiceClient();
  const { data: profile } = await service
    .from('student_profiles')
    .select('id, mobile_verified_at')
    .eq('id', data.user.id)
    .maybeSingle();

  await setStudentSessionCookies(data.session.access_token, data.session.refresh_token);

  if (!profile || !profile.mobile_verified_at) {
    const email = encodeURIComponent(data.user.email || '');
    const name = encodeURIComponent(data.user.user_metadata?.full_name || '');
    return NextResponse.redirect(
      `${origin}/register?google=1&email=${email}&name=${name}&redirect=${encodeURIComponent(redirect)}`
    );
  }

  return NextResponse.redirect(`${origin}${redirect}`);
}
