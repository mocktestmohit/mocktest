import { NextRequest, NextResponse } from "next/server";
import { attemptsStore, SectionScoreBreakup } from "@/lib/attempts-store";
import { SAMPLE_QUESTIONS } from "@/lib/sample-questions";

export async function POST(req: NextRequest) {
  try {
    const { attemptId, sessionToken } = await req.json();
    const attempt = attemptsStore.get(attemptId);

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    }
    if (attempt.activeSessionToken !== sessionToken) {
      return NextResponse.json({ error: "Invalid session." }, { status: 409 });
    }
    if (attempt.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Attempt was cancelled due to a violation." },
        { status: 403 }
      );
    }

    if (attempt.status === "SUBMITTED" && attempt.scoreResult) {
      return NextResponse.json({ ok: true, attemptId: attempt.id });
    }

    // Server-side scoring
    let totalScore = 0;
    let maxScore = 0;
    let totalAttempted = 0;
    let totalCorrect = 0;
    let totalTimeSec = 0;

    const sectionMap = new Map<string, SectionScoreBreakup>();

    const questionResults = SAMPLE_QUESTIONS.map((q) => {
      maxScore += q.marksPositive;
      const resp = attempt.responses[q.id];
      const userAns = resp?.response ?? null;
      const timeSpent = resp?.timeSpentSec ?? 0;
      totalTimeSec += timeSpent;

      if (!sectionMap.has(q.sectionName)) {
        sectionMap.set(q.sectionName, {
          sectionName: q.sectionName,
          totalQuestions: 0,
          attempted: 0,
          correct: 0,
          score: 0,
          maxScore: 0,
        });
      }
      const sec = sectionMap.get(q.sectionName)!;
      sec.totalQuestions += 1;
      sec.maxScore += q.marksPositive;

      let isCorrect = false;
      let marksAwarded = 0;

      const hasAnswer =
        userAns !== null &&
        userAns !== "" &&
        (!Array.isArray(userAns) || userAns.length > 0);

      if (hasAnswer) {
        totalAttempted += 1;
        sec.attempted += 1;

        if (q.type === "MULTIPLE_CORRECT" && Array.isArray(q.correctAnswer)) {
          const userArr = Array.isArray(userAns) ? [...userAns].sort() : [];
          const corrArr = [...q.correctAnswer].sort();
          if (JSON.stringify(userArr) === JSON.stringify(corrArr)) {
            isCorrect = true;
            marksAwarded = q.marksPositive;
          } else if (
            userArr.length > 0 &&
            userArr.every((a) => corrArr.includes(a))
          ) {
            marksAwarded = q.marksPartial ?? 0;
          } else {
            marksAwarded = -q.marksNegative;
          }
        } else {
          const normalizedUser = String(userAns).trim().toLowerCase();
          const normalizedCorr = String(q.correctAnswer).trim().toLowerCase();
          if (normalizedUser === normalizedCorr) {
            isCorrect = true;
            marksAwarded = q.marksPositive;
          } else {
            marksAwarded = -q.marksNegative;
          }
        }

        if (isCorrect) {
          totalCorrect += 1;
          sec.correct += 1;
        }
      }

      totalScore += marksAwarded;
      sec.score += marksAwarded;

      return {
        questionId: q.id,
        prompt: q.prompt,
        userResponse: userAns,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        isCorrect,
        marksAwarded,
        timeSpentSec: timeSpent,
      };
    });

    const accuracyPct =
      totalAttempted > 0
        ? Math.round((totalCorrect / totalAttempted) * 100)
        : 0;
    const avgTimePerQuestionSec = Math.round(
      totalTimeSec / SAMPLE_QUESTIONS.length
    );

    attempt.status = "SUBMITTED";
    attempt.submittedAt = Date.now();
    attempt.scoreResult = {
      totalScore,
      maxScore,
      accuracyPct,
      avgTimePerQuestionSec,
      percentile: null, // Shown only when enough site-wide attempts exist
      rank: null,
      sections: Array.from(sectionMap.values()),
      questionResults,
    };

    return NextResponse.json({ ok: true, attemptId: attempt.id });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit attempt." },
      { status: 500 }
    );
  }
}
