import { NextResponse } from 'next/server';
import { clearStudentSessionCookies } from '@/lib/student-auth';

export async function POST() {
  await clearStudentSessionCookies();
  return NextResponse.json({ ok: true });
}
