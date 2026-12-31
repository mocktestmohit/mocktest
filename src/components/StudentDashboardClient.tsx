'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Play, RotateCcw, Download, LogOut, AlertTriangle } from 'lucide-react';

type TabKey = 'home' | 'tests' | 'performance' | 'solutions' | 'purchases' | 'profile';

interface DashboardData {
  profile: {
    id: string;
    name: string;
    mobile: string;
    email: string;
    city: string;
    state: string;
    counselling_consent: boolean;
    deletion_requested_at: string | null;
  };
  series: Array<{
    enrolmentId: string;
    seriesId: string;
    title: string;
    slug: string;
    isFree: boolean;
    pricePaidPaise: number;
    expiresAt: string | null;
    status: string;
    mocks: Array<{
      mockTestId: string;
      slug: string;
      title: string;
      sequenceOrder: number;
      status: string;
      lockedReason?: string;
      latestCompletedAttemptId?: string;
      latestScore?: number | null;
      maxScore?: number | null;
      canPractice: boolean;
      canRequestReattempt: boolean;
    }>;
  }>;
  attempts: Array<{
    id: string;
    mock_test_id: string;
    status: string;
    is_practice: boolean;
    started_at: string;
    submitted_at: string | null;
    total_score: number | null;
    max_score: number | null;
    accuracy_pct: number | null;
    rank: number | null;
    time_taken_sec: number | null;
    mock_tests?: { title: string; slug: string } | null;
  }>;
  orders: Array<{
    id: string;
    final_amount_paise: number;
    status: string;
    invoice_number: string | null;
    paid_at: string | null;
    created_at: string;
    test_series?: { title: string } | null;
  }>;
}

export default function StudentDashboardClient() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('home');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [editName, setEditName] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [editConsent, setEditConsent] = useState(true);

  async function loadDashboard() {
    setLoading(true);
    const res = await fetch('/api/dashboard');
    if (res.status === 401) {
      router.push('/login?redirect=/dashboard');
      return;
    }
    const json = await res.json();
    setData(json);
    if (json.profile) {
      setEditName(json.profile.name);
      setEditCity(json.profile.city);
      setEditState(json.profile.state);
      setEditConsent(json.profile.counselling_consent);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleRequestReattempt(seriesId: string, mockTestId: string) {
    const res = await fetch('/api/series/request-reattempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seriesId, mockTestId }),
    });
    const json = await res.json();
    setMsg(res.ok ? 'Re-attempt request submitted to admin.' : json.error);
    loadDashboard();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editName,
        city: editCity,
        state: editState,
        counsellingConsent: editConsent,
      }),
    });
    setMsg(res.ok ? 'Profile updated.' : 'Failed to update profile.');
    loadDashboard();
  }

  async function handleRequestDeletion() {
    if (!confirm('Are you sure you want to request account deletion?')) return;
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'REQUEST_DELETION' }),
    });
    setMsg(res.ok ? 'Account deletion request recorded.' : 'Failed to submit request.');
    loadDashboard();
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  if (loading || !data) {
    return <div className="min-h-screen bg-slate-50 p-8 text-center text-slate-500">Loading dashboard...</div>;
  }

  const mainAttempts = data.attempts.filter((a) => !a.is_practice);
  const allMocks = data.series.flatMap((s) => s.mocks.map((m) => ({ ...m, seriesId: s.seriesId, seriesTitle: s.title })));
  const nextAvailableMock = allMocks.find((m) => m.status === 'IN_PROGRESS' || m.status === 'AVAILABLE');
  const completedCount = allMocks.filter((m) => m.status === 'COMPLETED').length;

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'tests', label: 'My Tests' },
    { key: 'performance', label: 'Performance' },
    { key: 'solutions', label: 'Solutions' },
    { key: 'purchases', label: 'My Purchases' },
    { key: 'profile', label: 'Profile' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome, {data.profile.name}</h1>
            <p className="text-sm text-slate-600">{data.profile.city}, {data.profile.state}</p>
          </div>
          <Link
            href="/mock-tests"
            className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-semibold hover:bg-indigo-700"
          >
            Browse Test Series
          </Link>
        </div>

        {msg && (
          <div className="mb-4 rounded-lg bg-indigo-50 border border-indigo-200 px-4 py-2.5 text-sm text-indigo-800">
            {msg}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-slate-200 mb-6">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                tab === t.key
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'home' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-900">Continue Next Mock</h2>
              {nextAvailableMock ? (
                <div className="mt-4 flex items-center justify-between gap-4 p-4 rounded-lg bg-indigo-50 border border-indigo-100">
                  <div>
                    <p className="text-xs font-medium text-indigo-600">{nextAvailableMock.seriesTitle}</p>
                    <p className="text-base font-bold text-slate-900">{nextAvailableMock.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">Status: {nextAvailableMock.status}</p>
                  </div>
                  <Link
                    href={`/mock-tests/${nextAvailableMock.slug}?seriesId=${nextAvailableMock.seriesId}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-semibold hover:bg-indigo-700"
                  >
                    <Play className="w-4 h-4" />
                    {nextAvailableMock.status === 'IN_PROGRESS' ? 'Resume' : 'Start'}
                  </Link>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  No active mock available. Enrol in a test series to begin.
                </p>
              )}

              <h3 className="text-base font-semibold text-slate-900 mt-6 mb-3">Recent Scores</h3>
              {mainAttempts.length === 0 ? (
                <p className="text-sm text-slate-500">Not enough data yet. Complete a mock to see scores.</p>
              ) : (
                <div className="space-y-2">
                  {mainAttempts.slice(-5).reverse().map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-sm border border-slate-100 rounded-lg px-3.5 py-2.5">
                      <span className="font-medium text-slate-800">{a.mock_tests?.title || 'Mock Test'}</span>
                      <span className="font-semibold text-indigo-600">
                        {a.total_score ?? 0} / {a.max_score ?? 0}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-900">Overall Progress</h2>
              <p className="text-3xl font-bold text-indigo-600 mt-3">
                {completedCount} of {allMocks.length || 10}
              </p>
              <p className="text-xs text-slate-500 mt-1">Mocks completed across enrolled series</p>
            </div>
          </div>
        )}

        {tab === 'tests' && (
          <div className="space-y-6">
            {data.series.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-600">
                You have not enrolled in any test series yet.
              </div>
            ) : (
              data.series.map((s) => (
                <div key={s.seriesId} className="bg-white rounded-xl border border-slate-200 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
                      <p className="text-xs text-slate-500">
                        {s.isFree || s.pricePaidPaise === 0 ? 'Free' : `Paid ₹${(s.pricePaidPaise / 100).toFixed(0)}`}
                        {s.expiresAt ? ` • Expires ${new Date(s.expiresAt).toLocaleDateString('en-IN')}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 divide-y divide-slate-100">
                    {s.mocks.map((m) => (
                      <div key={m.mockTestId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {m.sequenceOrder}. {m.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {m.status === 'LOCKED' ? m.lockedReason : `Status: ${m.status}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {m.status === 'LOCKED' && (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
                              <Lock className="w-3.5 h-3.5" /> Locked
                            </span>
                          )}
                          {(m.status === 'AVAILABLE' || m.status === 'IN_PROGRESS') && (
                            <Link
                              href={`/mock-tests/${m.slug}?seriesId=${s.seriesId}`}
                              className="rounded-lg bg-indigo-600 text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-indigo-700"
                            >
                              {m.status === 'IN_PROGRESS' ? 'Resume' : 'Start Test'}
                            </Link>
                          )}
                          {m.canPractice && (
                            <Link
                              href={`/mock-tests/${m.slug}?seriesId=${s.seriesId}&practice=1`}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 text-indigo-700 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-50"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Practice
                            </Link>
                          )}
                          {m.canRequestReattempt && (
                            <button
                              onClick={() => handleRequestReattempt(s.seriesId, m.mockTestId)}
                              className="rounded-lg bg-amber-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-amber-700"
                            >
                              Request re-attempt
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'performance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Score Trend</h2>
              {mainAttempts.length < 2 ? (
                <p className="text-sm text-slate-500">Not enough data (complete at least 2 mocks to view trend &amp; comparison).</p>
              ) : (
                <div className="flex items-end gap-3 h-36 pt-4">
                  {mainAttempts.map((a, idx) => {
                    const pct = a.max_score ? Math.max(5, Math.round(((a.total_score || 0) / a.max_score) * 100)) : 10;
                    return (
                      <div key={a.id} className="flex-1 flex flex-col items-center gap-1">
                        <span className="text-xs font-semibold text-slate-700">{a.total_score ?? 0}</span>
                        <div className="w-full max-w-[40px] bg-indigo-600 rounded-t" style={{ height: `${pct}%` }} />
                        <span className="text-[11px] text-slate-500">M{idx + 1}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">Mock-by-Mock Breakdown</h2>
              {mainAttempts.length === 0 ? (
                <p className="text-sm text-slate-500">Not enough data.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-2">Mock</th>
                        <th className="py-2">Score</th>
                        <th className="py-2">Percentage</th>
                        <th className="py-2">Accuracy</th>
                        <th className="py-2">Time</th>
                        <th className="py-2">Rank</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {mainAttempts.map((a) => {
                        const pct = a.max_score ? (((a.total_score || 0) / a.max_score) * 100).toFixed(1) : '0.0';
                        return (
                          <tr key={a.id}>
                            <td className="py-2.5 font-medium text-slate-900">{a.mock_tests?.title || 'Mock'}</td>
                            <td className="py-2.5">{a.total_score ?? 0} / {a.max_score ?? 0}</td>
                            <td className="py-2.5">{pct}%</td>
                            <td className="py-2.5">{a.accuracy_pct ?? 0}%</td>
                            <td className="py-2.5">{a.time_taken_sec ? `${Math.round(a.time_taken_sec / 60)}m` : 'N/A'}</td>
                            <td className="py-2.5">{a.rank ?? 'N/A'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'solutions' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Completed Tests &amp; Solutions</h2>
            {data.attempts.length === 0 ? (
              <p className="text-sm text-slate-500">No completed tests yet.</p>
            ) : (
              <div className="space-y-2">
                {data.attempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between border border-slate-100 rounded-lg px-4 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {a.mock_tests?.title || 'Mock Test'} {a.is_practice ? '(Practice)' : ''}
                      </p>
                      <p className="text-xs text-slate-500">
                        Score: {a.total_score ?? 0} / {a.max_score ?? 0}
                      </p>
                    </div>
                    <Link
                      href={`/mock-tests/${a.mock_tests?.slug || ''}?reviewAttemptId=${a.id}`}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      View Solutions
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'purchases' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">My Purchases</h2>
            {data.orders.length === 0 ? (
              <p className="text-sm text-slate-500">No orders found.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.orders.map((o) => (
                  <div key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{o.test_series?.title || 'Test Series'}</p>
                      <p className="text-xs text-slate-500">
                        ₹{(o.final_amount_paise / 100).toFixed(2)} • Status: {o.status}
                      </p>
                    </div>
                    {o.status === 'PAID' && (
                      <a
                        href={`/api/payments/invoice/${o.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" /> Invoice
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Profile &amp; Consent</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={editConsent}
                  onChange={(e) => setEditConsent(e.target.checked)}
                />
                Receive counselling &amp; exam updates
              </label>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-semibold hover:bg-indigo-700"
              >
                Save Changes
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                <LogOut className="w-4 h-4" /> Log out
              </button>
              <button
                onClick={handleRequestDeletion}
                disabled={Boolean(data.profile.deletion_requested_at)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
              >
                <AlertTriangle className="w-4 h-4" />
                {data.profile.deletion_requested_at ? 'Deletion Requested' : 'Request Account Deletion'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
