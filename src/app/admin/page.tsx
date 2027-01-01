import Link from 'next/link';
import { Plus, FileText, Users, Shield, LogOut } from 'lucide-react';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  let session;
  let mockTests: Array<{
    id: string;
    title: string;
    slug: string;
    is_published: boolean;
    is_free: boolean;
    created_at: string;
    exams: { name?: string } | { name?: string }[] | null;
  }> | null = null;
  let loadError: string | null = null;

  try {
    session = await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR']);
    const service = getSupabaseServiceClient();

    const { data, error } = await service
      .from('mock_tests')
      .select('id, title, slug, is_published, is_free, created_at, exams(name)')
      .order('created_at', { ascending: false })
      .limit(25);

    if (error) {
      loadError = error.message;
    } else {
      mockTests = data;
    }
  } catch (err: unknown) {
    const e = err as { digest?: string; message?: string };
    if (e?.digest?.startsWith('NEXT_REDIRECT')) {
      throw err;
    }
    loadError = e?.message || 'Unknown server error';
  }

  if (loadError || !session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-xl border border-red-200 p-6">
          <h1 className="text-lg font-semibold text-red-700 mb-2">Admin Page Error</h1>
          <p className="text-sm text-slate-700 font-mono bg-red-50 p-3 rounded-lg break-words">
            {loadError || 'Failed to load admin session.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-indigo-600" />
            <span className="font-semibold text-slate-900">Admin Panel</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
              {session.admin.role}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm">
            {session.admin.role === 'SUPER_ADMIN' && (
              <Link
                href="/admin/leads"
                className="text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
              >
                <Users className="w-4 h-4" />
                Leads
              </Link>
            )}
            <span className="text-slate-500">{session.admin.email}</span>
            <form action="/api/admin/auth/session" method="DELETE">
              <Link
                href="/admin/login"
                className="text-slate-600 hover:text-red-600 flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </Link>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Mock Tests</h1>
            <p className="text-sm text-slate-500">
              Upload a PDF of questions &amp; solutions to create a mock test.
            </p>
          </div>
          <Link
            href="/admin/mock-tests/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Mock Test
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {!mockTests || mockTests.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <FileText className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">No mock tests yet</p>
              <p className="text-sm mt-1">
                Click &ldquo;Create Mock Test&rdquo; to upload your first PDF.
              </p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Exam</th>
                  <th className="px-6 py-3">Access</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockTests.map((mt) => (
                  <tr key={mt.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {mt.title}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {(mt.exams as { name?: string } | null)?.name ?? '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          mt.is_free
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {mt.is_free ? 'Free' : 'Paid'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          mt.is_published
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {mt.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/mock-tests/${mt.id}`}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        Open Wizard
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
