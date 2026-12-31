"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  FileText,
  ArrowRight,
  Share2,
  Check,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EXAMS } from "@/lib/exams-data";

type TabCategory =
  | "All"
  | "Management"
  | "Undergraduate"
  | "Medical"
  | "Other Postgraduate";

function mapToTab(slug: string, cat: string): TabCategory {
  if (slug === "cuet-pg" || slug === "clat-pg") return "Other Postgraduate";
  if (cat === "management") return "Management";
  if (cat === "medical") return "Medical";
  return "Undergraduate";
}

export default function MockTestsPage() {
  const [tab, setTab] = useState<TabCategory>("All");
  const [search, setSearch] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const filteredMocks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXAMS.flatMap((exam) => {
      const tabCat = mapToTab(exam.slug, exam.category);
      if (tab !== "All" && tabCat !== tab) return [];
      if (
        q &&
        !exam.name.toLowerCase().includes(q) &&
        !exam.shortDescription.toLowerCase().includes(q)
      ) {
        return [];
      }
      return exam.availableMocks.map((m) => ({
        ...m,
        examName: exam.name,
        examSlug: exam.slug,
        tabCat,
        markingSummary: exam.markingSummary,
      }));
    });
  }, [tab, search]);

  function copyShareLink(mockSlug: string, examSlug: string) {
    const url = `${window.location.origin}/lead?exam=${examSlug}&mock=${mockSlug}`;
    navigator.clipboard?.writeText(url);
    setCopiedSlug(mockSlug);
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  const tabs: TabCategory[] = [
    "All",
    "Management",
    "Undergraduate",
    "Medical",
    "Other Postgraduate",
  ];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                21 Entrance Exams
              </span>
              <h1 className="mt-3 font-heading text-[30px] font-extrabold tracking-tight text-[#0B1020] sm:text-[40px]">
                Free Mock Tests
              </h1>
              <p className="mt-1.5 text-base text-[#475569]">
                Choose a mock test to start. Returning verified students skip
                the form and OTP.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exam..."
                className="h-12 w-full rounded-xl border border-[#E8EAF2] bg-white pl-10 pr-4 text-sm text-[#0B1020] shadow-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`min-h-[40px] rounded-xl px-4 font-heading text-xs font-semibold transition ${
                  tab === t
                    ? "bg-[#4F46E5] text-white shadow-[0_3px_0_#3730A3]"
                    : "border border-[#E8EAF2] bg-white text-[#475569] shadow-[0_2px_0_#E8EAF2] hover:text-[#0B1020]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Tactile 3D Cards */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMocks.map((mock) => (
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
                  <p className="mt-3 text-xs text-[#64748B]">
                    {mock.markingSummary}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2.5">
                  <Link
                    href={`/lead?exam=${mock.examSlug}&mock=${mock.slug}`}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border-2 border-[#0B1020] bg-[#EEF2FF] px-4 font-heading text-sm font-bold text-[#0B1020] shadow-[4px_4px_0_#0B1020] transition hover:bg-[#4F46E5] hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0B1020]"
                  >
                    Start Test
                    <ArrowRight className="ml-1.5 h-4 w-4" strokeWidth={1.75} />
                  </Link>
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
      </main>
      <Footer />
    </>
  );
}
