import { NextRequest, NextResponse } from "next/server";
import { attemptsStore } from "@/lib/attempts-store";

export async function POST(req: NextRequest) {
  try {
    const { attemptId, sessionToken, questionId, status, response, timeSpentSec } =
      await req.json();

    const attempt = attemptsStore.get(attemptId);
    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }
    if (attempt.activeSessionToken !== sessionToken) {
      return NextResponse.json(
        { error: "Session invalidated.", code: "MULTI_SESSION" },
        { status: 409 }
      );
    }
    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json(
        { error: `Attempt is ${attempt.status}.`, status: attempt.status },
        { status: 403 }
      );
    }

    attempt.responses[questionId] = {
      questionId,
      status,
      response,
      timeSpentSec: Number(timeSpentSec || 0),
    };

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
