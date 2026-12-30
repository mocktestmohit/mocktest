"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { EXAMS } from "@/lib/exams-data";

export function ExamSearch() {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return EXAMS.filter(
      (exam) =>
        exam.name.toLowerCase().includes(q) ||
        exam.categoryName.toLowerCase().includes(q) ||
        exam.shortDescription.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  return (
    <div className="relative mx-auto mt-8 max-w-xl">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-4 h-5 w-5 text-[#64748B]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your exam (e.g. CAT, JEE Main, NEET UG, CLAT)..."
          aria-label="Search entrance exams"
          className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-white pl-12 pr-4 text-base text-[#0F172A] placeholder-[#64748B] shadow-sm transition focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
        />
      </div>

      {results.length > 0 && (
        <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-lg">
          {results.map((exam) => (
            <Link
              key={exam.slug}
              href={`/exams/${exam.slug}`}
              className="flex min-h-[44px] items-center justify-between border-b border-[#E2E8F0] px-4 py-3 text-left last:border-b-0 hover:bg-[#F8FAFC]"
            >
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {exam.name}
                </p>
                <p className="text-xs text-[#475569]">{exam.categoryName}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4F46E5]" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
