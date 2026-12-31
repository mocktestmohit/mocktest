import Link from "next/link";
import { ArrowRight, Calendar, Clock, Grid, BarChart3, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ExamSearch } from "@/components/ExamSearch";
import { BRAND_NAME } from "@/lib/brand";

const MANAGEMENT_EXAMS = [
  { name: "CAT", slug: "cat" },
  { name: "NMAT", slug: "nmat" },
  { name: "SNAP", slug: "snap" },
  { name: "CMAT", slug: "cmat" },
  { name: "MAT", slug: "mat" },
  { name: "ATMA", slug: "atma" },
  { name: "SRCC GBO", slug: "srcc-gbo" },
  { name: "MAH MBA CET", slug: "mah-mba-cet" },
];

const UG_EXAMS = [
  { name: "CUET UG", slug: "cuet-ug" },
  { name: "MAH CET UG", slug: "mah-cet-ug" },
  { name: "IPU CET", slug: "ipu-cet" },
  { name: "JEE Main", slug: "jee-main" },
  { name: "JEE Advanced", slug: "jee-advanced" },
  { name: "BITSAT", slug: "bitsat" },
  { name: "SRMJEEE", slug: "srmjeee" },
  { name: "VITEEE", slug: "viteee" },
  { name: "CLAT UG", slug: "clat-ug" },
];

const MEDICAL_EXAMS = [
  { name: "NEET UG", slug: "neet-ug" },
  { name: "NEET PG", slug: "neet-pg" },
];

const OTHER_PG_EXAMS = [
  { name: "CUET PG", slug: "cuet-pg" },
  { name: "CLAT PG", slug: "clat-pg" },
];

const FAQS = [
  {
    q: "Are these mock tests really free?",
    a: "Yes. Every student gets free access to full-length computer-based mock tests with instant scorecards and solutions.",
  },
  {
    q: "Why do I need to verify my mobile number with OTP?",
    a: "OTP verification keeps your test attempts and dashboard secure, and lets returning students skip the form.",
  },
  {
    q: "How realistic is the exam screen?",
    a: "Our exam engine mirrors real computer-based tests: server-synced countdown timers, question palettes, sectional time locks, and strict fullscreen anti-cheating rules.",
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
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#EEF2FF] px-3.5 py-1 text-xs font-semibold text-[#4F46E5]">
                Management · Undergraduate · Medical
              </span>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl">
                Practise Like It&apos;s Exam Day
              </h1>
              <p className="mt-4 text-base text-[#475569] sm:text-lg">
                Free computer-based mock tests for CAT, CUET, JEE, NEET, CLAT,
                and 15+ Indian entrance exams—with instant scorecards.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/mock-tests" className="btn-primary">
                  Take a Free Mock Test
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link href="/exam-dates" className="btn-secondary">
                  <Calendar className="mr-2 h-4 w-4 text-[#4F46E5]" />
                  Check Exam Dates
                </Link>
              </div>

              <div className="mt-6">
                <ExamSearch />
              </div>
            </div>

            {/* Original SVG Hero Illustration: Student taking CBT on laptop & phone */}
            <div className="flex justify-center">
              <svg
                viewBox="0 0 460 340"
                className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 shadow-sm"
                role="img"
                aria-label="Illustration of a student taking a computer-based mock test on laptop and phone with timer and question palette"
              >
                {/* Laptop */}
                <rect x="30" y="36" width="290" height="190" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
                <rect x="44" y="52" width="262" height="24" rx="6" fill="#EEF2FF" />
                <text x="56" y="68" fontSize="11" fontWeight="700" fill="#4F46E5">VARC · Q 12/24</text>
                <rect x="234" y="56" width="62" height="16" rx="4" fill="#4F46E5" />
                <text x="244" y="68" fontSize="10" fontWeight="700" fill="#FFFFFF">38:45</text>

                {/* Question lines */}
                <rect x="46" y="90" width="160" height="10" rx="4" fill="#E2E8F0" />
                <rect x="46" y="108" width="140" height="10" rx="4" fill="#E2E8F0" />
                <rect x="46" y="130" width="150" height="22" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.5" />
                <rect x="46" y="160" width="150" height="22" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
                <rect x="46" y="190" width="150" height="22" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />

                {/* Question Palette on Laptop */}
                <rect x="216" y="88" width="88" height="124" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
                <circle cx="236" cy="108" r="8" fill="#10B981" />
                <circle cx="260" cy="108" r="8" fill="#10B981" />
                <circle cx="284" cy="108" r="8" fill="#EF4444" />
                <circle cx="236" cy="132" r="8" fill="#F59E0B" />
                <circle cx="260" cy="132" r="8" fill="#4F46E5" />
                <circle cx="284" cy="132" r="8" fill="#E2E8F0" />
                <path d="M16 232 L334 232 L322 246 L28 246 Z" fill="#CBD5E1" />

                {/* Phone */}
                <rect x="336" y="110" width="94" height="170" rx="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
                <rect x="348" y="128" width="70" height="16" rx="4" fill="#EEF2FF" />
                <text x="356" y="140" fontSize="9" fontWeight="700" fill="#4F46E5">19:52</text>
                <rect x="348" y="154" width="70" height="8" rx="3" fill="#E2E8F0" />
                <rect x="348" y="172" width="70" height="18" rx="5" fill="#EEF2FF" stroke="#4F46E5" />
                <rect x="348" y="196" width="70" height="18" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
                <rect x="348" y="236" width="70" height="24" rx="6" fill="#4F46E5" />
                <text x="362" y="252" fontSize="9" fontWeight="700" fill="#FFFFFF">Submit</text>
              </svg>
            </div>
          </div>
        </section>

        {/* Three Large Category Cards + Other Postgraduate */}
        <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Choose your exam category
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Select an exam to view its pattern, rules, and free mock tests.
            </p>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {/* Management */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-[#0F172A]">Management</h3>
                <p className="mt-1 text-xs text-[#475569]">MBA &amp; PGDM entrance tests</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {MANAGEMENT_EXAMS.map((ex) => (
                    <Link
                      key={ex.slug}
                      href={`/exams/${ex.slug}`}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                    >
                      {ex.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Undergraduate */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <Grid className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-[#0F172A]">Undergraduate</h3>
                <p className="mt-1 text-xs text-[#475569]">Engineering, Law, BBA &amp; Central Universities</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {UG_EXAMS.map((ex) => (
                    <Link
                      key={ex.slug}
                      href={`/exams/${ex.slug}`}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                    >
                      {ex.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Medical */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-[#0F172A]">Medical</h3>
                <p className="mt-1 text-xs text-[#475569]">MBBS, BDS &amp; PG Medical</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {MEDICAL_EXAMS.map((ex) => (
                    <Link
                      key={ex.slug}
                      href={`/exams/${ex.slug}`}
                      className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                    >
                      {ex.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Small Other Postgraduate group */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white px-6 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Other Postgraduate</h3>
                <p className="text-xs text-[#475569]">CUET PG and CLAT PG</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {OTHER_PG_EXAMS.map((ex) => (
                  <Link
                    key={ex.slug}
                    href={`/exams/${ex.slug}`}
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#4F46E5] hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                  >
                    {ex.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            How {BRAND_NAME} works
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-4">
            {[
              { step: "1. Choose test", desc: "Pick your target exam & free mock." },
              { step: "2. Enter details", desc: "Quick 30-sec OTP verification." },
              { step: "3. Take test", desc: "Real CBT screen with live timer." },
              { step: "4. See result", desc: "Instant scorecard & solutions." },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-center"
              >
                <p className="text-sm font-bold text-[#4F46E5]">{item.step}</p>
                <p className="mt-1.5 text-xs text-[#475569]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Clock, title: "Server-Synced Timer", desc: "Refreshing never resets your countdown." },
                { icon: Grid, title: "Question Palette", desc: "Track Answered, Marked & Not Visited." },
                { icon: BarChart3, title: "Instant Analysis", desc: "Section-wise accuracy & time per question." },
                { icon: CheckCircle2, title: "Exam-Day Integrity", desc: "Distraction-free fullscreen CBT mode." },
              ].map((f) => (
                <div key={f.title} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <f.icon className="h-5 w-5 text-[#4F46E5]" />
                  <h3 className="mt-3 text-sm font-bold text-[#0F172A]">{f.title}</h3>
                  <p className="mt-1 text-xs text-[#475569]">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-8 space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q} className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                <h3 className="text-base font-semibold text-[#0F172A]">{faq.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
