import { NextRequest, NextResponse } from "next/server";

export interface ExamDateOverride {
  slug: string;
  regStart: string | null;
  regEnd: string | null;
  examDate: string | null;
  fee: string;
  lastVerified: string;
}

const globalForDates = globalThis as unknown as {
  __ppExamDates?: Map<string, ExamDateOverride>;
};

const DEFAULT_OFFICIAL_DATES: ExamDateOverride[] = [
  {
    slug: "mah-mba-cet",
    regStart: "2026-12-20",
    regEnd: "2027-01-15",
    examDate: "2027-01-28",
    fee: "₹1,200 (General) / ₹1,000 (Reserved)",
    lastVerified: "2026-12-31",
  },
  {
    slug: "cmat-2027",
    regStart: "2026-11-15",
    regEnd: "2026-12-25",
    examDate: "2027-02-11",
    fee: "₹2,500 (Gen Male) / ₹1,250 (Female/Reserved)",
    lastVerified: "2026-12-31",
  },
  {
    slug: "srcc-gbo",
    regStart: "2026-12-10",
    regEnd: "2027-01-31",
    examDate: "2027-02-27",
    fee: "₹2,500 (General) / ₹1,500 (Reserved)",
    lastVerified: "2026-12-31",
  },
  {
    slug: "feb-mat",
    regStart: "2026-12-15",
    regEnd: "2027-02-25",
    examDate: "2027-03-07",
    fee: "₹2,100 (Single Mode)",
    lastVerified: "2026-12-31",
  },
  {
    slug: "cuet-pg",
    regStart: "2026-12-26",
    regEnd: "2027-01-25",
    examDate: "2027-03-02",
    fee: "₹1,400 (General, up to 2 papers)",
    lastVerified: "2026-12-31",
  },
];

export const examDatesStore =
  globalForDates.__ppExamDates ??
  new Map<string, ExamDateOverride>(
    DEFAULT_OFFICIAL_DATES.map((d) => [d.slug, d])
  );
globalForDates.__ppExamDates = examDatesStore;

export async function GET() {
  return NextResponse.json({
    overrides: Array.from(examDatesStore.values()),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [body];
    for (const item of items) {
      if (!item.slug) continue;
      examDatesStore.set(String(item.slug), {
        slug: String(item.slug),
        regStart: item.regStart || null,
        regEnd: item.regEnd || null,
        examDate: item.examDate || null,
        fee: item.fee || "To be announced",
        lastVerified:
          item.lastVerified ||
          new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date()),
      });
    }
    return NextResponse.json({ ok: true, count: items.length });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
