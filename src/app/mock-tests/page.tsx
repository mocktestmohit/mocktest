"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Clock,
  FileText,
  ArrowRight,
  ArrowLeft,
  Share2,
  Check,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EXAMS } from "@/lib/exams-data";
import QuickLeadModal from "@/components/QuickLeadModal";

const MANAGEMENT_EXAM_CARDS = [
  {
    key: "mat",
    label: "MAT MOCK TEST",
    matchSlug: "feb-mat",
    questions: 150,
    durationMin: 120,
    marksPerQuestion: 1,
    negativeMarking: "-0.25",
    totalMarks: 150,
  },
  {
    key: "cmat",
    label: "CMAT MOCK TEST",
    matchSlug: "cmat-2027",
    questions: 100,
    durationMin: 180,
    marksPerQuestion: 4,
    negativeMarking: "-1",
    totalMarks: 400,
  },
  {
    key: "cuet-pg",
    label: "CUET PG MOCK TEST",
    matchSlug: "cuet-pg",
    questions: 75,
    durationMin: 90,
    marksPerQuestion: 4,
    negativeMarking: "-1",
    totalMarks: 300,
  },
  {
    key: "srcc-gbo",
    label: "SRCC GBO MOCK TEST",
    matchSlug: "srcc-gbo",
    questions: 160,
    durationMin: 120,
    marksPerQuestion: 4,
    negativeMarking: "-1",
    totalMarks: 640,
  },
  {
    key: "mhcet",
    label: "MHCET MOCK TEST",
    matchSlug: "mah-mba-cet",
    questions: 200,
    durationMin: 150,
    marksPerQuestion: 1,
    negativeMarking: "No negative",
    totalMarks: 200,
  },
];

export default function MockTestsPage() {
  const router = useRouter();
  const [selectedExamKey, setSelectedExamKey] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [pendingMock, setPendingMock] = useState<{
    slug: string;
    examName: string;
    title: string;
  } | null>(null);

  const examCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MANAGEMENT_EXAM_CARDS.map((card) => {
      const exam =
        EXAMS.find((e) => e.slug === card.key || e.slug === card.matchSlug) ||
        EXAMS.find(
          (e) =>
            e.slug.includes(card.key) ||
            e.name.toLowerCase().includes(card.key.replace('-', ' '))
        ) ||
        EXAMS[0];
      return {
        ...card,
        exam,
      };
    }).filter((c) => !q || c.label.toLowerCase().includes(q) || c.exam.name.toLowerCase().includes(q));
  }, [search]);

  const activeExamCard = useMemo(
    () => examCards.find((c) => c.key === selectedExamKey) || null,
    [examCards, selectedExamKey]
  );

  const tenMocks = useMemo(() => {
    if (!activeExamCard) return [];
    const exam = activeExamCard.exam;
    const baseMock = exam.availableMocks[0] || {
      slug: `${exam.slug}-free-mock-1`,
      title: `${activeExamCard.label} 1`,
      questions: 100,
      durationMin: 120,
    };
    return Array.from({ length: 10 }, (_, idx) => {
      const num = idx + 1;
      const existing = exam.availableMocks[idx];
      return {
        slug: existing?.slug || `${activeExamCard.key}-mock-${num}`,
        title: `${activeExamCard.label} ${num}`,
        questions: activeExamCard.questions,
        durationMin: activeExamCard.durationMin,
        totalMarks: activeExamCard.totalMarks,
        marksPerQuestion: activeExamCard.marksPerQuestion,
        negativeMarking: activeExamCard.negativeMarking,
        examName: activeExamCard.label,
        examSlug: exam.slug,
        markingSummary: `+${activeExamCard.marksPerQuestion} per correct • ${activeExamCard.negativeMarking} negative • ${activeExamCard.totalMarks} Total Marks`,
      };
    });
  }, [activeExamCard]);

  function copyShareLink(mockSlug: string, examSlug: string) {
    const url = `${window.location.origin}/lead?exam=${examSlug}&mock=${mockSlug}`;
    navigator.clipboard?.writeText(url);
    setCopiedSlug(mockSlug);
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                Management Exams
              </span>
              <h1 className="mt-3 font-heading text-[30px] font-extrabold tracking-tight text-[#0B1020] sm:text-[40px]">
                {activeExamCard ? activeExamCard.label : "Free MBA Entrance Exam Mock Test 2027"}
              </h1>
              <p className="mt-1.5 text-base text-[#475569]">
                {activeExamCard
                  ? `Select from ${activeExamCard.exam.availableMocks.length} free mock test${activeExamCard.exam.availableMocks.length === 1 ? "" : "s"} below to start.`
                  : "Practice free full-length MBA entrance exam mock tests for MAH MBA CET, CMAT, MAT, CUET PG, and SRCC GBO 2027 with real exam timers and instant scorecards."}
              </p>
            </div>

            {!activeExamCard && (
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search management exam..."
                  className="h-12 w-full rounded-xl border border-[#E8EAF2] bg-white pl-10 pr-4 text-sm text-[#0B1020] shadow-sm focus:border-[#4F46E5] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Management Section */}
          {!activeExamCard ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {examCards.map((card) => (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setSelectedExamKey(card.key)}
                  className="text-left flex flex-col justify-between rounded-2xl border border-[#E8EAF2] bg-white p-6 shadow-[0_6px_0_#E8EAF2] transition duration-200 hover:-translate-y-1 hover:border-[#4F46E5]/40 hover:shadow-[0_8px_0_#E0E7FF]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 font-heading text-xs font-bold uppercase tracking-wide text-[#4F46E5]">
                        Management
                      </span>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                        {card.exam.availableMocks.length} Free Mock{card.exam.availableMocks.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <h2 className="mt-4 font-heading text-xl font-extrabold text-[#0B1020]">
                      {card.label}
                    </h2>
                    <p className="mt-2 text-xs text-[#64748B] line-clamp-2">
                      {card.exam.shortDescription}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center font-heading text-sm font-bold text-[#4F46E5]">
                      Open Mock Tests
                      <ArrowRight className="ml-1.5 h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <Link
                      href={`/exams/${card.exam.slug}`}
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                      className="text-xs font-semibold text-[#475569] underline-offset-2 hover:text-[#4F46E5] hover:underline"
                    >
                      Exam details
                    </Link>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setSelectedExamKey(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8EAF2] bg-white px-4 py-2 text-sm font-semibold text-[#475569] hover:text-[#0B1020]"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Management Exams
              </button>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {tenMocks.map((mock) => (
                  <div
                    key={mock.slug}
                    className="flex flex-col justify-between rounded-2xl border border-[#E8EAF2] bg-white p-6 shadow-[0_6px_0_#E8EAF2] transition duration-200 hover:-translate-y-1 hover:border-[#4F46E5]/40 hover:shadow-[0_8px_0_#E0E7FF]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 font-heading text-xs font-bold uppercase tracking-wide text-[#4F46E5]">
                          {mock.examName}
                        </span>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                          Free
                        </span>
                      </div>
                      <h2 className="mt-3 font-heading text-lg font-bold text-[#0B1020]">
                        {mock.title}
                      </h2>
                      <div className="tabular-nums mt-3 flex flex-wrap gap-3 text-xs font-medium text-[#475569]">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F9FC] px-2.5 py-1">
                          <FileText className="h-3.5 w-3.5 text-[#4F46E5]" strokeWidth={1.75} />
                          {mock.questions} Qs
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F9FC] px-2.5 py-1">
                          <Clock className="h-3.5 w-3.5 text-[#4F46E5]" strokeWidth={1.75} />
                          {mock.durationMin} mins
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-[#64748B]">{mock.markingSummary}</p>
                    </div>

                    <div className="mt-6 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPendingMock({
                            slug: mock.slug,
                            examName: mock.examName,
                            title: mock.title,
                          })
                        }
                        className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border-2 border-[#0B1020] bg-[#EEF2FF] px-4 font-heading text-sm font-bold text-[#0B1020] shadow-[4px_4px_0_#0B1020] transition hover:bg-[#4F46E5] hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0B1020]"
                      >
                        Start Test
                        <ArrowRight className="ml-1.5 h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => copyShareLink(mock.slug, mock.examSlug)}
                        title="Copy shareable link"
                        className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-[#E8EAF2] bg-white text-[#475569] shadow-[0_3px_0_#E8EAF2] transition hover:bg-[#F8F9FC] active:translate-y-0.5"
                      >
                        {copiedSlug === mock.slug ? (
                          <Check className="h-4 w-4 text-[#15803D]" strokeWidth={1.75} />
                        ) : (
                          <Share2 className="h-4 w-4" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exam Comparison Table */}
          <section className="mt-14 rounded-2xl border border-[#E8EAF2] bg-white p-6">
            <h2 className="font-heading text-2xl font-bold text-[#0B1020]">
              MBA entrance exam pattern comparison
            </h2>
            <p className="mt-1.5 text-sm text-[#475569]">
              Compare question count, duration, and marking scheme across all available exams.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8EAF2] text-xs font-semibold text-[#475569]">
                    <th className="py-3 pr-4">Exam</th>
                    <th className="py-3 px-4">Questions</th>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Marking</th>
                    <th className="py-3 pl-4">Dates</th>
                  </tr>
                </thead>
                <tbody>
                  {EXAMS.map((exam) => (
                    <tr key={exam.slug} className="border-b border-[#E8EAF2] last:border-b-0">
                      <td className="py-3 pr-4 font-semibold text-[#0B1020]">
                        <Link href={`/exams/${exam.slug}`} className="text-[#4F46E5] hover:underline">
                          {exam.name}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-[#475569]">{exam.totalQuestions}</td>
                      <td className="py-3 px-4 text-[#475569]">{exam.totalDurationMin} mins</td>
                      <td className="py-3 px-4 text-[#475569]">{exam.markingSummary}</td>
                      <td className="py-3 pl-4">
                        <Link href="/exam-dates" className="text-[#4F46E5] hover:underline">
                          Check exam dates
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* How to Analyse Mocks */}
          <section className="mt-10 rounded-2xl border border-[#E8EAF2] bg-white p-6">
            <h2 className="font-heading text-2xl font-bold text-[#0B1020]">
              How to analyse your MBA mock test
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Taking a mock test is only half the work. After submitting, review your instant scorecard to separate conceptual gaps from time-management errors:
            </p>
            <ul className="mt-4 space-y-2 text-sm text-[#475569]">
              <li>1. Re-attempt unattempted and wrong questions without a timer before checking solutions.</li>
              <li>2. Track accuracy by section to spot high-yield topics that need revision.</li>
              <li>3. Note questions where you spent too much time and practice skipping them earlier.</li>
            </ul>
          </section>

          {/* Visible FAQs */}
          <section className="mt-10 rounded-2xl border border-[#E8EAF2] bg-white p-6">
            <h2 className="font-heading text-2xl font-bold text-[#0B1020]">
              Frequently asked questions
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <h3 className="font-semibold text-[#0B1020]">Are these MBA entrance exam mock tests free?</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Yes. You can take full-length computer-based mock tests for MAH MBA CET, CMAT 2027, Feb MAT, CUET PG, and SRCC GBO with instant scorecards at no cost.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#0B1020]">Do the mocks follow the latest exam pattern?</h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Yes. Each mock test is aligned with the exam&apos;s current question count, duration, and marking scheme.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
      {pendingMock && (
        <QuickLeadModal
          title={`Start ${pendingMock.title}`}
          subtitle="Enter your name, mobile number, email, and location to begin."
          submitLabel="Start Mock Test"
          targetExam={pendingMock.examName}
          onClose={() => setPendingMock(null)}
          onSuccess={() => {
            const slug = pendingMock.slug;
            setPendingMock(null);
            router.push(`/test/${slug}`);
          }}
        />
      )}
    </>
  );
}
