import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ExamSearch } from "@/components/ExamSearch";
import { EXAM_CATEGORIES, getExamsByCategory } from "@/lib/exams-data";
import { BRAND_NAME } from "@/lib/brand";

const FAQS = [
  {
    q: "Are these mock tests really free?",
    a: "Yes. Every student gets access to free full-length mock tests with detailed section-wise analysis and solutions.",
  },
  {
    q: "Why do I need to verify my mobile number with OTP?",
    a: "OTP verification keeps your test attempts, scores, and dashboard secure, and lets you log back in anytime without re-entering your details.",
  },
  {
    q: "How realistic is the exam screen?",
    a: "Our exam engine mirrors real computer-based tests: server-synced countdown timers, question palettes, sectional time locks, numeric keypads, and strict fullscreen anti-cheating rules.",
  },
  {
    q: "Can I take the test on my phone?",
    a: "Yes. The interface is mobile-first and responsive on Android Chrome, iPhone Safari, tablets, and laptops.",
  },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-white">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
          <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#EEF2FF] px-3.5 py-1 text-xs font-semibold text-[#4F46E5]">
            Built for Indian Entrance Exams
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl">
            Practice like it&apos;s exam day.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#475569] sm:text-lg">
            Take a free, realistic computer-based mock test for CAT, JEE, NEET,
            CLAT, CUET, and 15+ other entrance exams—with instant scorecards.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/lead?exam=cat" className="btn-primary w-full sm:w-auto">
              Take a Free Mock Test
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="#categories"
              className="btn-secondary w-full sm:w-auto"
            >
              Browse All 21 Exams
            </Link>
          </div>

          <ExamSearch />
        </section>

        {/* Categories */}
        <section
          id="categories"
          className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Choose your exam category
              </h2>
              <p className="mt-2 text-sm text-[#475569] sm:text-base">
                Select an exam to view its latest pattern, rules, and free mock
                tests.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {EXAM_CATEGORIES.map((cat) => {
                const exams = getExamsByCategory(cat.slug);
                return (
                  <div
                    key={cat.slug}
                    className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#4F46E5]/40 hover:shadow-md"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-[#0F172A]">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#475569]">
                        {exams.length} exams available
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {exams.map((exam) => (
                          <Link
                            key={exam.slug}
                            href={`/exams/${exam.slug}`}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                          >
                            {exam.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            How {BRAND_NAME} works
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0F172A]">
                1. Pick your exam &amp; verify OTP
              </h3>
              <p className="mt-2 text-sm text-[#475569]">
                Quick 30-second signup with mobile OTP. Returning students log in
                instantly.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0F172A]">
                2. Take the proctored CBT mock
              </h3>
              <p className="mt-2 text-sm text-[#475569]">
                Distraction-free fullscreen interface with server-synced timer
                and question palette.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0F172A]">
                3. Get instant analysis
              </h3>
              <p className="mt-2 text-sm text-[#475569]">
                Review section-wise accuracy, time per question, solutions, and
                site percentile.
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-8 space-y-4">
              {FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5"
                >
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
