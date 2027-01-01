import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle, PhoneCall, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { attemptsStore } from "@/lib/attempts-store";

export const metadata: Metadata = {
  title: "Mock Test Result",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const attempt = attemptsStore.get(attemptId);

  if (!attempt || attempt.status !== "SUBMITTED" || !attempt.scoreResult) {
    notFound();
  }

  const res = attempt.scoreResult;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>

          {/* Score Summary */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Your Mock Test Scorecard
            </h1>
            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Total Score</p>
                <p className="mt-1 text-2xl font-bold text-[#4F46E5]">
                  {res.totalScore} / {res.maxScore}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Accuracy</p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                  {res.accuracyPct}%
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Avg Time / Q</p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">
                  {res.avgTimePerQuestionSec}s
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Site Percentile</p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {res.percentile !== null
                    ? `${res.percentile}%ile`
                    : "Pending more attempts"}
                </p>
              </div>
            </div>

            {/* Single clear CTA */}
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#4F46E5]/20 bg-[#EEF2FF] p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Want a personalised study plan?
                </h2>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Talk to an exam mentor for free section-wise strategy.
                </p>
              </div>
              <Link href="/contact" className="btn-primary shrink-0">
                <PhoneCall className="mr-2 h-4 w-4" />
                Book free counselling
              </Link>
            </div>
          </section>

          {/* Section-wise Breakup */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Section-wise Breakup
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#475569]">
                    <th className="py-3 pr-4">Section</th>
                    <th className="py-3 px-4">Attempted</th>
                    <th className="py-3 px-4">Correct</th>
                    <th className="py-3 pl-4">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {res.sections.map((s) => (
                    <tr
                      key={s.sectionName}
                      className="border-b border-[#E2E8F0] last:border-b-0"
                    >
                      <td className="py-3 pr-4 font-semibold text-[#0F172A]">
                        {s.sectionName}
                      </td>
                      <td className="py-3 px-4 text-[#475569]">
                        {s.attempted} / {s.totalQuestions}
                      </td>
                      <td className="py-3 px-4 text-[#475569]">{s.correct}</td>
                      <td className="py-3 pl-4 font-semibold text-[#0F172A]">
                        {s.score} / {s.maxScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Question Review */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Solutions &amp; Explanations
            </h2>
            <div className="mt-4 space-y-4">
              {res.questionResults.map((qr, idx) => (
                <div
                  key={qr.questionId}
                  className="rounded-xl border border-[#E2E8F0] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#475569]">
                      Question {idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        qr.isCorrect ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {qr.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      {qr.marksAwarded > 0
                        ? `+${qr.marksAwarded}`
                        : qr.marksAwarded}{" "}
                      marks
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#0F172A]">
                    {qr.prompt}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#475569]">
                    <span>
                      Your Answer:{" "}
                      <strong className="text-[#0F172A]">
                        {Array.isArray(qr.userResponse)
                          ? qr.userResponse.join(", ") || "Not Attempted"
                          : qr.userResponse || "Not Attempted"}
                      </strong>
                    </span>
                    <span>
                      Correct Answer:{" "}
                      <strong className="text-emerald-700">
                        {Array.isArray(qr.correctAnswer)
                          ? qr.correctAnswer.join(", ")
                          : qr.correctAnswer}
                      </strong>
                    </span>
                  </div>
                  <p className="mt-2 rounded-lg bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                    <strong>Explanation:</strong> {qr.explanation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
