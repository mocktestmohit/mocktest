"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Clock, FileText, ArrowRight, Share2, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EXAMS } from "@/lib/exams-data";

type TabCategory = "All" | "Management" | "Undergraduate" | "Medical" | "Other Postgraduate";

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
      if (q && !exam.name.toLowerCase().includes(q) && !exam.shortDescription.toLowerCase().includes(q)) {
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

  const tabs: TabCategory[] = ["All", "Management", "Undergraduate", "Medical", "Other Postgraduate"];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            Free Mock Tests
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Choose a mock test to start. Returning verified students skip the form and OTP.
          </p>

          {/* Tabs & Search */}
          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {tabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition ${
                    tab === t
                      ? "bg-[#4F46E5] text-white"
                      : "border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exam..."
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          {/* Cards */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMocks.map((mock) => (
              <div
                key={mock.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-[#4F46E5]">
                      {mock.examName}
                    </span>
                    <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                      Free
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#0F172A]">
                    {mock.title}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {mock.questions} Qs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {mock.durationMin} mins
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#64748B]">{mock.markingSummary}</p>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <Link
                    href={`/lead?exam=${mock.examSlug}&mock=${mock.slug}`}
                    className="btn-primary flex-1 text-xs"
                  >
                    Start Test
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => copyShareLink(mock.slug, mock.examSlug)}
                    title="Copy shareable link"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                  >
                    {copiedSlug === mock.slug ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Share2 className="h-4 w-4" />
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
