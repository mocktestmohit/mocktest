import { NextRequest, NextResponse } from "next/server";
import { attemptsStore } from "@/lib/attempts-store";

export async function POST(req: NextRequest) {
  try {
    const { attemptId, sessionToken, violationType } = await req.json();
    const attempt = attemptsStore.get(attemptId);

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }
    if (attempt.activeSessionToken !== sessionToken) {
      return NextResponse.json({ error: "Invalid session." }, { status: 409 });
    }
    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({
        ok: true,
        status: attempt.status,
        cancelledReason: attempt.cancelledReason,
      });
    }

    const userAgent = req.headers.get("user-agent") || "unknown";
    attempt.violations.push({
      type: violationType || "TAB_SWITCH",
      occurredAt: new Date().toISOString(),
      userAgent,
    });

    // Strict anti-cheating: FIRST violation immediately cancels and locks attempt
    attempt.status = "CANCELLED";
    attempt.cancelledReason = `Exam cancelled due to ${violationType || "TAB_SWITCH"} violation.`;

    return NextResponse.json({
      ok: true,
      status: attempt.status,
      cancelledReason: attempt.cancelledReason,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
