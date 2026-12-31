import { NextRequest, NextResponse } from "next/server";

const globalForWa = globalThis as unknown as {
  __ppWaClicks?: Record<string, number>;
};

export const waClicksStore = globalForWa.__ppWaClicks ?? {};
globalForWa.__ppWaClicks = waClicksStore;

export async function POST(req: NextRequest) {
  try {
    const { exam } = await req.json();
    const key = String(exam || "general");
    waClicksStore[key] = (waClicksStore[key] || 0) + 1;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
