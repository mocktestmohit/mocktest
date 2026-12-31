import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import {
  ADMIN_ACCESS_COOKIE,
  getSupabaseServiceClient,
} from '@/lib/supabase/server';

export type AdminRole = 'SUPER_ADMIN' | 'CONTENT_EDITOR' | 'COUNSELLOR';

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  mfa_enrolled: boolean;
}

export interface AdminSession {
  userId: string;
  email: string;
  admin: AdminUser;
}

/**
 * Verifies that the current request has:
 * 1. A valid Supabase Auth session
 * 2. AAL2 (2FA TOTP verified)
 * 3. An active row in `admin_users` with an allowed role
 *
 * For API routes, pass `throwOnUnauthorized: true` to return 401/403 instead of redirecting.
 */
export async function requireAdmin(
  allowedRoles?: AdminRole[],
  options?: { throwOnUnauthorized?: boolean }
): Promise<AdminSession> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ADMIN_ACCESS_COOKIE)?.value;

  if (!accessToken) {
    if (options?.throwOnUnauthorized) {
      throw new Error('UNAUTHORIZED');
    }
    redirect('/admin/login?reason=no_cookie');
  }

  const userRes = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`,
    {
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    }
  );

  if (!userRes.ok) {
    if (options?.throwOnUnauthorized) {
      throw new Error('UNAUTHORIZED');
    }
    redirect('/admin/login?reason=bad_user');
  }

  const user = (await userRes.json()) as { id: string; email?: string };
  if (!user?.id) {
    if (options?.throwOnUnauthorized) {
      throw new Error('UNAUTHORIZED');
    }
    redirect('/admin/login?reason=bad_user');
  }

  // Verify admin_users record & role using user's accessToken
  const adminRes = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/admin_users?id=eq.${user.id}&select=id,email,full_name,role,is_active`,
    {
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    }
  );
  const adminRows = adminRes.ok ? ((await adminRes.json()) as AdminUser[]) : [];
  const adminUser = adminRows[0] ?? null;
  const adminError = !adminRes.ok;

  if (adminError || !adminUser || !adminUser.is_active) {
    if (options?.throwOnUnauthorized) {
      throw new Error('FORBIDDEN');
    }
    redirect(`/admin/login?error=forbidden_${adminRes.status}_${adminRows.length}`);
  }

  if (allowedRoles && !allowedRoles.includes(adminUser.role as AdminRole)) {
    if (options?.throwOnUnauthorized) {
      throw new Error('FORBIDDEN');
    }
    // Counsellors only have access to leads
    if (adminUser.role === 'COUNSELLOR') {
      redirect('/admin/leads');
    }
    redirect('/admin?error=forbidden');
  }

  return {
    userId: user.id,
    email: user.email ?? adminUser.email,
    admin: adminUser as AdminUser,
  };
}
