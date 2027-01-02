"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ExternalLink, Search, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EXAMS } from "@/lib/exams-data";

type DateTab = "Management";

interface ExamDateRow {
  slug: string;
  name: string;
  tab: DateTab;
  conductingBody: string;
  regStart: string | null; // ISO YYYY-MM-DD or null ("To be announced")
  regEnd: string | null;
  examDate: string | null;
  fee: string;
  officialUrl: string;
  lastVerified: string;
}

const CONDUCTING_BODIES: Record<string, string> = {
  cat: "IIMs",
  nmat: "GMAC",
  snap: "SIU",
  cmat: "NTA",
  mat: "AIMA",
  atma: "AIMS",
  "srcc-gbo": "SRCC, DU",
  "mah-mba-cet": "State CET Cell, MH",
  "mah-cet-ug": "State CET Cell, MH",
  "ipu-cet": "GGSIPU",
  "cuet-ug": "NTA",
  "cuet-pg": "NTA",
  "jee-main": "NTA",
  "jee-advanced": "IITs",
  bitsat: "BITS Pilani",
  srmjeee: "SRMIST",
  viteee: "VIT",
  "neet-ug": "NTA",
  "neet-pg": "NBEMS",
  "clat-ug": "Consortium of NLUs",
  "clat-pg": "Consortium of NLUs",
};

function mapTab(_slug: string, _cat: string): DateTab {
  return "Management";
}

function getIndiaTodayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

type DateStatus = "Upcoming" | "Registration Open" | "Closing Soon" | "Closed" | "Exam Over";

function computeStatus(row: ExamDateRow, todayIST: string): DateStatus {
  if (row.examDate && todayIST > row.examDate) return "Exam Over";
  if (row.regEnd && todayIST > row.regEnd) return "Closed";
  if (row.regStart && row.regEnd && todayIST >= row.regStart && todayIST <= row.regEnd) {
    const endMs = new Date(row.regEnd).getTime();
    const todayMs = new Date(todayIST).getTime();
    const daysLeft = Math.ceil((endMs - todayMs) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 7) return "Closing Soon";
    return "Registration Open";
  }
  return "Upcoming";
}

const STATUS_STYLES: Record<DateStatus, string> = {
  Upcoming: "bg-slate-100 text-slate-700",
  "Registration Open": "bg-emerald-50 text-emerald-700",
  "Closing Soon": "bg-amber-50 text-amber-700",
  Closed: "bg-red-50 text-red-700",
  "Exam Over": "bg-slate-100 text-slate-500",
};

const OFFICIAL_2027_DATES: Record<
  string,
  { regStart: string; regEnd: string; examDate: string; fee: string }
> = {
  "mah-mba-cet": {
    regStart: "2026-12-20",
    regEnd: "2027-01-15",
    examDate: "2027-01-28",
    fee: "₹1,200 (General) / ₹1,000 (Reserved)",
  },
  "cmat-2027": {
    regStart: "2026-11-15",
    regEnd: "2026-12-25",
    examDate: "2027-02-11",
    fee: "₹2,500 (Gen Male) / ₹1,250 (Female/Reserved)",
  },
  cmat: {
    regStart: "2026-11-15",
    regEnd: "2026-12-25",
    examDate: "2027-02-11",
    fee: "₹2,500 (Gen Male) / ₹1,250 (Female/Reserved)",
  },
  mat: {
    regStart: "2026-12-15",
    regEnd: "2027-02-25",
    examDate: "2027-03-07 (PBT), 2027-03-14 (CBT)",
    fee: "₹2,100 (Single Mode)",
  },
  "srcc-gbo": {
    regStart: "2026-12-10",
    regEnd: "2027-01-31",
    examDate: "2027-02-27",
    fee: "₹2,500 (General) / ₹1,500 (Reserved)",
  },
  "feb-mat": {
    regStart: "2026-12-15",
    regEnd: "2027-02-25",
    examDate: "2027-03-07",
    fee: "₹2,100 (Single Mode)",
  },
  "cuet-pg": {
    regStart: "2026-12-26",
    regEnd: "2027-01-25",
    examDate: "2027-03-02",
    fee: "₹1,400 (General, up to 2 papers)",
  },
};

export default function ExamDatesPage() {
  const [tab, setTab] = useState<DateTab>("Management");
  const [search, setSearch] = useState("");
  const todayIST = useMemo(() => getIndiaTodayISO(), []);

  const rows: ExamDateRow[] = useMemo(
    () =>
      EXAMS.map((ex) => {
        if (ex.slug === "jee-main") {
          return {
            slug: ex.slug,
            name: ex.name,
            tab: mapTab(ex.slug, ex.category),
            conductingBody: CONDUCTING_BODIES[ex.slug] || "Official Body",
            regStart: "2026-10-24",
            regEnd: "2026-11-22",
            examDate: "2027-01-20",
            fee: "To be announced",
            officialUrl: ex.officialSourceUrl,
            lastVerified: "2027-01-01",
          };
        }
        const official = OFFICIAL_2027_DATES[ex.slug];
        return {
          slug: ex.slug,
          name: ex.name,
          tab: mapTab(ex.slug, ex.category),
          conductingBody: CONDUCTING_BODIES[ex.slug] || "Official Body",
          regStart: official?.regStart ?? null,
          regEnd: official?.regEnd ?? null,
          examDate: official?.examDate ?? null,
          fee: official?.fee ?? "To be announced",
          officialUrl: ex.officialSourceUrl,
          lastVerified: official ? "2026-12-31" : ex.patternLastVerifiedAt,
        };
      }),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => r.tab === tab)
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.conductingBody.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (!a.regEnd && !b.regEnd) return 0;
        if (!a.regEnd) return 1;
        if (!b.regEnd) return -1;
        return a.regEnd.localeCompare(b.regEnd);
      });
  }, [rows, tab, search]);

  const tabs: DateTab[] = ["Management"];

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            Entrance Exam Dates
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Official registration windows, exam dates, and fees. Unannounced dates show &ldquo;To be announced&rdquo;.
          </p>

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
                      : "border border-[#E2E8F0] bg-white text-[#475569]"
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

          {/* Desktop Table */}
          <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-sm lg:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs uppercase text-[#475569]">
                  <th className="p-4">Exam</th>
                  <th className="p-4">Conducting Body</th>
                  <th className="p-4">Reg. Start</th>
                  <th className="p-4">Reg. Last Date</th>
                  <th className="p-4">Exam Date</th>
                  <th className="p-4">Fee</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const status = computeStatus(r, todayIST);
                  return (
                    <tr key={r.slug} className="border-b border-[#E2E8F0] last:border-b-0">
                      <td className="p-4">
                        <p className="font-bold text-[#0F172A]">{r.name}</p>
                        <p className="text-[11px] text-[#64748B]">Verified: {r.lastVerified}</p>
                      </td>
                      <td className="p-4 text-[#475569]">{r.conductingBody}</td>
                      <td className="p-4 text-[#475569]">{r.regStart || "To be announced"}</td>
                      <td className="p-4 text-[#475569]">{r.regEnd || "To be announced"}</td>
                      <td className="p-4 text-[#475569]">{r.examDate || "To be announced"}</td>
                      <td className="p-4 text-[#475569]">{r.fee}</td>
                      <td className="p-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
                          {status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/lead?exam=${r.slug}`}
                            className="inline-flex min-h-[36px] items-center rounded-lg bg-[#4F46E5] px-3 text-xs font-semibold text-white hover:bg-[#4338ca]"
                          >
                            Take Mock
                          </Link>
                          <a
                            href={r.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${r.name} official website`}
                            className="p-1.5 text-[#475569] hover:text-[#0F172A]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="mt-6 space-y-4 lg:hidden">
            {filtered.map((r) => {
              const status = computeStatus(r, todayIST);
              return (
                <div key={r.slug} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">{r.name}</h2>
                      <p className="text-xs text-[#475569]">{r.conductingBody}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
                      {status}
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <dt className="text-[#64748B]">Reg. Start</dt>
                      <dd className="font-medium text-[#0F172A]">{r.regStart || "To be announced"}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Reg. Last Date</dt>
                      <dd className="font-medium text-[#0F172A]">{r.regEnd || "To be announced"}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Exam Date</dt>
                      <dd className="font-medium text-[#0F172A]">{r.examDate || "To be announced"}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Application Fee</dt>
                      <dd className="font-medium text-[#0F172A]">{r.fee}</dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                    <span className="text-[11px] text-[#64748B]">Verified: {r.lastVerified}</span>
                    <Link href={`/lead?exam=${r.slug}`} className="btn-primary text-xs">
                      Take Mock
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
