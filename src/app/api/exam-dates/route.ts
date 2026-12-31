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

export const examDatesStore =
  globalForDates.__ppExamDates ?? new Map<string, ExamDateOverride>();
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
