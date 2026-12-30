import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { attemptsStore } from "@/lib/attempts-store";

export default function DashboardPage() {
  const attempts = Array.from(attemptsStore.values()).reverse();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">
                Student Dashboard
              </h1>
              <p className="mt-1 text-sm text-[#475569]">
                View your mock test attempts, scores, and privacy controls.
              </p>
            </div>
            <Link href="/#categories" className="btn-primary">
              Take Another Mock
            </Link>
          </div>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Your Test Attempts
            </h2>
            {attempts.length === 0 ? (
              <p className="mt-4 text-sm text-[#475569]">
                No mock test attempts yet. Pick an exam to get started!
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {attempts.map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">
                        {att.mockSlug}
                      </p>
                      <p className="text-xs text-[#475569]">
                        Status:{" "}
                        <span className="font-semibold">{att.status}</span>
                        {att.cancelledReason ? ` — ${att.cancelledReason}` : ""}
                      </p>
                    </div>
                    {att.status === "SUBMITTED" && att.scoreResult ? (
                      <Link
                        href={`/results/${att.id}`}
                        className="btn-secondary text-xs"
                      >
                        View Scorecard ({att.scoreResult.totalScore}/
                        {att.scoreResult.maxScore})
                      </Link>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
