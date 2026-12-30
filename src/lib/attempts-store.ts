export type QuestionPaletteStatus =
  | "NOT_VISITED"
  | "NOT_ANSWERED"
  | "ANSWERED"
  | "MARKED_FOR_REVIEW"
  | "ANSWERED_AND_MARKED";

export interface AttemptResponseRecord {
  questionId: string;
  status: QuestionPaletteStatus;
  response: string | string[] | null;
  timeSpentSec: number;
}

export interface ViolationRecord {
  type: "TAB_SWITCH" | "BLUR" | "FULLSCREEN_EXIT" | "MULTI_SESSION";
  occurredAt: string;
  userAgent: string;
}

export interface SectionScoreBreakup {
  sectionName: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  score: number;
  maxScore: number;
}

export interface AttemptScoreResult {
  totalScore: number;
  maxScore: number;
  accuracyPct: number;
  avgTimePerQuestionSec: number;
  percentile: number | null;
  rank: number | null;
  sections: SectionScoreBreakup[];
  questionResults: {
    questionId: string;
    prompt: string;
    userResponse: string | string[] | null;
    correctAnswer: string | string[];
    explanation: string;
    isCorrect: boolean;
    marksAwarded: number;
    timeSpentSec: number;
  }[];
}

export interface TestAttemptRecord {
  id: string;
  mockSlug: string;
  examSlug: string;
  leadId: string;
  status: "IN_PROGRESS" | "SUBMITTED" | "CANCELLED" | "EXPIRED";
  startedAt: number;
  serverEndAt: number;
  submittedAt: number | null;
  cancelledReason: string | null;
  activeSessionToken: string;
  responses: Record<string, AttemptResponseRecord>;
  violations: ViolationRecord[];
  scoreResult: AttemptScoreResult | null;
}

const globalForAttempts = globalThis as unknown as {
  __ppAttemptsStore?: Map<string, TestAttemptRecord>;
};

export const attemptsStore =
  globalForAttempts.__ppAttemptsStore ?? new Map<string, TestAttemptRecord>();
globalForAttempts.__ppAttemptsStore = attemptsStore;
