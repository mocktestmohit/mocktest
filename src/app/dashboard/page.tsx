import { redirect } from 'next/navigation';
import { getStudentSession } from '@/lib/student-auth';
import StudentDashboardClient from '@/components/StudentDashboardClient';

export default async function DashboardPage() {
  const session = await getStudentSession();
  if (!session) {
    redirect('/login?redirect=/dashboard');
  }

  return <StudentDashboardClient />;
}
