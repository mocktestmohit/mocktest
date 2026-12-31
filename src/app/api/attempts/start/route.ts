import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { attemptsStore, TestAttemptRecord } from "@/lib/attempts-store";
import { getSanitizedQuestions } from "@/lib/sample-questions";

export async function POST(req: NextRequest) {
  try {
    const { mockSlug, sessionToken } = await req.json();
    const leadId =
      req.cookies.get("pp_lead_id")?.value ||
      req.cookies.get("pp_verified_mobile")?.value ||
      "guest_demo";

    const examSlug = String(mockSlug || "cat-free-mock-1").replace(
      /-free-mock-\d+$/,
      ""
    );

    // Check if there is an existing IN_PROGRESS attempt for this lead + mock
    let existing: TestAttemptRecord | undefined;
    for (const att of attemptsStore.values()) {
      if (
        att.leadId === leadId &&
        att.mockSlug === mockSlug &&
        att.status === "IN_PROGRESS"
      ) {
        existing = att;
        break;
      }
    }

    if (existing) {
      // Single active session enforcement
      if (sessionToken && existing.activeSessionToken !== sessionToken) {
        return NextResponse.json(
          {
            error:
              "Another active session is already running for this test. Only one device or tab is allowed.",
            code: "MULTI_SESSION",
          },
          { status: 409 }
        );
      }

      if (Date.now() >= existing.serverEndAt) {
        existing.status = "EXPIRED";
      } else {
        return NextResponse.json({
          attemptId: existing.id,
          sessionToken: existing.activeSessionToken,
          serverEndAt: existing.serverEndAt,
          status: existing.status,
          responses: existing.responses,
          questions: getSanitizedQuestions(mockSlug),
        });
      }
    }

    const id = `att_${crypto.randomUUID().slice(0, 8)}`;
    const newSessionToken = crypto.randomUUID();
    const now = Date.now();
    const durationMs = 20 * 60 * 1000; // 20 mins for sample mock

    const attempt: TestAttemptRecord = {
      id,
      mockSlug: String(mockSlug || "cat-free-mock-1"),
      examSlug,
      leadId,
      status: "IN_PROGRESS",
      startedAt: now,
      serverEndAt: now + durationMs,
      submittedAt: null,
      cancelledReason: null,
      activeSessionToken: newSessionToken,
      responses: {},
      violations: [],
      scoreResult: null,
    };

    attemptsStore.set(id, attempt);

    return NextResponse.json({
      attemptId: attempt.id,
      sessionToken: attempt.activeSessionToken,
      serverEndAt: attempt.serverEndAt,
      status: attempt.status,
      responses: attempt.responses,
      questions: getSanitizedQuestions(),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to start attempt." },
      { status: 500 }
    );
  }
}
