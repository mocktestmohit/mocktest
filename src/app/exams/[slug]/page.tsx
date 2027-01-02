import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EXAMS, getExamBySlug } from "@/lib/exams-data";
import { BRAND_NAME } from "@/lib/brand";

export function generateStaticParams() {
  return EXAMS.map((exam) => ({ slug: exam.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExamBySlug(slug);
  if (!exam) return { title: `Exam Not Found — ${BRAND_NAME}` };

  const title = `${exam.name} Free Mock Test, Exam Pattern & Syllabus`;
  const description = `${exam.shortDescription} Practice free ${exam.name} computer-based mock tests (${exam.totalQuestions} questions, ${exam.totalDurationMin} mins, ${exam.markingSummary}) with instant scorecards.`;

  return {
    title,
    description,
    keywords: [
      `${exam.name} mock test`,
      `${exam.name} free mock test`,
      `${exam.name} online test series`,
      `${exam.name} exam pattern`,
      `${exam.name} syllabus`,
      `${exam.categoryName} entrance mock test`,
    ],
    alternates: {
      canonical: `/exams/${exam.slug}`,
    },
    openGraph: {
      title: `${title} | ${BRAND_NAME}`,
      description,
      url: `/exams/${exam.slug}`,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: `${title} | ${BRAND_NAME}`,
      description,
    },
  };
}

export default async function ExamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exam = getExamBySlug(slug);
  if (!exam) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://testpicker.online";
  const faqs = [
    {
      q: `How many questions and minutes are in the ${exam.name} mock test?`,
      a: `The ${exam.name} mock test has ${exam.totalQuestions} questions to be completed in ${exam.totalDurationMin} minutes.`,
    },
    {
      q: `What is the marking scheme for ${exam.name}?`,
      a: `${exam.name} follows the marking scheme: ${exam.markingSummary}.`,
    },
    {
      q: `Is the ${exam.name} mock test on ${BRAND_NAME} free?`,
      a: `Yes, you can take the full-length ${exam.name} computer-based mock test for free with instant scorecards and analytics.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: exam.categoryName, item: `${siteUrl}/mock-tests` },
          { "@type": "ListItem", position: 3, name: exam.name, item: `${siteUrl}/exams/${exam.slug}` },
        ],
      },
      {
        "@type": "Course",
        name: `${exam.name} Free Mock Test Series`,
        description: exam.overview,
        provider: {
          "@type": "Organization",
          name: BRAND_NAME,
          url: siteUrl,
        },
        isAccessibleForFree: true,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#475569]">
            <Link href="/" className="hover:text-[#0F172A]">
              Home
            </Link>
            <span>/</span>
            <span>{exam.categoryName}</span>
            <span>/</span>
            <span className="text-[#0F172A]">{exam.name}</span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                {exam.name} Free Mock Test
              </h1>
              <p className="mt-2 text-base text-[#475569]">
                {exam.shortDescription}
              </p>
            </div>
            <Link
              href={`/lead?exam=${exam.slug}`}
              className="btn-primary shrink-0"
            >
              Take Free Mock Test
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {/* Overview */}
          <section className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">Overview</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {exam.overview}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Total Questions</p>
                <p className="mt-1 text-xl font-bold text-[#0F172A]">
                  {exam.totalQuestions}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Total Duration</p>
                <p className="mt-1 text-xl font-bold text-[#0F172A]">
                  {exam.totalDurationMin} mins
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs text-[#475569]">Marking Scheme</p>
                <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {exam.markingSummary}
                </p>
              </div>
            </div>
          </section>

          {/* Exam Pattern */}
          <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0F172A]">Exam Pattern</h2>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-semibold text-[#475569]">
                  {exam.templateStatus}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#475569]">
                  <Calendar className="h-3.5 w-3.5" />
                  Verified: {exam.patternLastVerifiedAt}
                </span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#475569]">
                    <th className="py-3 pr-4 font-semibold">Section</th>
                    <th className="py-3 px-4 font-semibold">Questions</th>
                    <th className="py-3 pl-4 font-semibold">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.sections.map((sec) => (
                    <tr
                      key={sec.name}
                      className="border-b border-[#E2E8F0] last:border-b-0"
                    >
                      <td className="py-3 pr-4 font-medium text-[#0F172A]">
                        {sec.name}
                      </td>
                      <td className="py-3 px-4 text-[#475569]">
                        {sec.questions}
                      </td>
                      <td className="py-3 pl-4 text-[#475569]">
                        {sec.durationMin
                          ? `${sec.durationMin} mins (locked)`
                          : "Shared"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-[#475569]">
              Official reference:{" "}
              <a
                href={exam.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#4F46E5] hover:underline"
              >
                {exam.officialSourceUrl}
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </section>

          {/* Syllabus */}
          <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">Syllabus</h2>
            {/* TODO: Confirm official topic-wise syllabus breakdown for {exam.name} */}
            <p className="mt-2 text-sm text-[#475569]">
              {exam.name} covers {exam.sections.map((s) => s.name).join(", ")}.
            </p>
          </section>

          {/* Section-wise Tips */}
          <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">Section-wise tips</h2>
            {/* TODO: Add verified section-wise preparation tips for {exam.name} */}
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              {exam.sections.map((sec) => (
                <li key={sec.name}>
                  <span className="font-semibold text-[#0F172A]">{sec.name}:</span>{" "}
                  Focus on accuracy across all {sec.questions} questions and manage time effectively.
                </li>
              ))}
            </ul>
          </section>

          {/* Key Dates */}
          <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A]">Key dates</h2>
            {/* TODO: Add confirmed registration, admit card, and exam dates for {exam.name} */}
            <p className="mt-2 text-sm text-[#475569]">
              Check the latest schedule on{" "}
              <Link href="/exam-dates" className="font-semibold text-[#4F46E5] hover:underline">
                Exam Dates
              </Link>{" "}
              or the official portal.
            </p>
          </section>

          {/* Rules */}
          <section className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <ShieldAlert className="h-5 w-5 text-[#4F46E5]" />
              Test Rules &amp; Integrity
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              {exam.rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F46E5]" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Available Mocks */}
          <section className="mt-8">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Available Mock Tests
            </h2>
            <div className="mt-4 space-y-3">
              {exam.availableMocks.map((mock) => (
                <div
                  key={mock.slug}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {mock.title}
                      </h3>
                      <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                        Free
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-4 text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        {mock.questions} Questions
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {mock.durationMin} mins
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/lead?exam=${exam.slug}&mock=${mock.slug}`}
                    className="btn-primary shrink-0"
                  >
                    Start Free Mock
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Preparation Guide Link for CMAT, MAT, CUET PG */}
          {["cmat", "mat", "cuet-pg"].includes(exam.slug) && (
            <section className="mt-10 rounded-2xl border border-[#E2E8F0] bg-[#EEF2FF]/50 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4F46E5]">
                Preparation Guide
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#0F172A]">
                CMAT, MAT and CUET PG 2027 Mock Test: Pattern, Dates and Practice Plan
              </h2>
              <p className="mt-1.5 text-sm text-[#475569]">
                Compare exam patterns, dates, and negative marking, and follow a step-by-step practice schedule.
              </p>
              <Link
                href="/blogs/cmat-mat-cuet-pg-mock-test-2027"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] hover:underline"
              >
                Read the full guide
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          )}

          {/* Frequently Asked Questions (AEO / GEO) */}
          <section className="mt-12 border-t border-[#E2E8F0] pt-10">
            <h2 className="text-xl font-bold text-[#0F172A]">
              {exam.name} Mock Test FAQs
            </h2>
            <div className="mt-4 space-y-4">
              {faqs.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                >
                  <h3 className="text-sm font-bold text-[#0F172A]">{item.q}</h3>
                  <p className="mt-1.5 text-sm text-[#475569]">{item.a}</p>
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
