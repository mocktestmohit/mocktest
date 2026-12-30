import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getLeadsStore } from "@/app/api/lead/route";
import { attemptsStore } from "@/lib/attempts-store";
import { EXAMS } from "@/lib/exams-data";

export default function AdminPage() {
  const leads = Array.from(getLeadsStore().values());
  const attempts = Array.from(attemptsStore.values());
  const completed = attempts.filter((a) => a.status === "SUBMITTED").length;
  const cancelled = attempts.filter((a) => a.status === "CANCELLED").length;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Admin Panel &amp; Lead Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Manage leads, exam templates, question bank, and funnel analytics.
            </p>
          </div>

          {/* Funnel Analytics */}
          <section className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <p className="text-xs text-[#475569]">OTP Verified Leads</p>
              <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                {leads.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <p className="text-xs text-[#475569]">Tests Started</p>
              <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                {attempts.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <p className="text-xs text-[#475569]">Completed</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {completed}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <p className="text-xs text-[#475569]">Cancelled (Anti-Cheat)</p>
              <p className="mt-1 text-2xl font-bold text-red-600">
                {cancelled}
              </p>
            </div>
          </section>

          {/* Leads Table */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">Captured Leads</h2>
            {leads.length === 0 ? (
              <p className="mt-3 text-sm text-[#475569]">
                No leads captured yet in this session.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#475569]">
                      <th className="py-3 pr-4">Name</th>
                      <th className="py-3 px-4">Mobile</th>
                      <th className="py-3 px-4">City</th>
                      <th className="py-3 px-4">Exam</th>
                      <th className="py-3 px-4">Consent</th>
                      <th className="py-3 pl-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((l) => (
                      <tr
                        key={l.id}
                        className="border-b border-[#E2E8F0] last:border-b-0"
                      >
                        <td className="py-3 pr-4 font-semibold">{l.name}</td>
                        <td className="py-3 px-4">{l.mobile}</td>
                        <td className="py-3 px-4">{l.city}</td>
                        <td className="py-3 px-4 uppercase">{l.targetExam}</td>
                        <td className="py-3 px-4">
                          {l.counsellingConsent ? "Yes" : "No"}
                        </td>
                        <td className="py-3 pl-4 font-semibold">{l.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Exam Templates */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Exam Templates ({EXAMS.length})
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              All seeded templates are marked DRAFT until verified against
              official bulletins.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
