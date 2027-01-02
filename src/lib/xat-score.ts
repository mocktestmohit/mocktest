export interface XatPart1Input {
  totalQuestions?: number;
  correct: number;
  wrong: number;
}

export interface XatPart1Result {
  totalQuestions: number;
  correct: number;
  wrong: number;
  unattempted: number;
  penalizedUnattempted: number;
  positiveMarks: number;
  wrongPenalty: number;
  unattemptedPenalty: number;
  rawScore: number;
}

export interface XatGkInput {
  totalQuestions?: number;
  correct: number;
  wrong: number;
}

export interface XatGkResult {
  totalQuestions: number;
  correct: number;
  wrong: number;
  unattempted: number;
  rawScore: number;
}

export const DEFAULT_PART1_QUESTIONS = 75;
export const DEFAULT_GK_QUESTIONS = 20;
export const FREE_UNATTEMPTED_LIMIT = 12;

export function calculateXatPart1Score({
  totalQuestions = DEFAULT_PART1_QUESTIONS,
  correct,
  wrong,
}: XatPart1Input): XatPart1Result {
  const safeTotal = Math.max(0, Math.floor(totalQuestions));
  const clampedCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correct || 0)));
  const clampedWrong = Math.max(0, Math.min(safeTotal - clampedCorrect, Math.floor(wrong || 0)));
  const unattempted = safeTotal - clampedCorrect - clampedWrong;
  const penalizedUnattempted = Math.max(0, unattempted - FREE_UNATTEMPTED_LIMIT);

  const positiveMarks = clampedCorrect * 1;
  const wrongPenalty = Number((clampedWrong * 0.25).toFixed(2));
  const unattemptedPenalty = Number((penalizedUnattempted * 0.1).toFixed(2));
  const rawScore = Number((positiveMarks - wrongPenalty - unattemptedPenalty).toFixed(2));

  return {
    totalQuestions: safeTotal,
    correct: clampedCorrect,
    wrong: clampedWrong,
    unattempted,
    penalizedUnattempted,
    positiveMarks,
    wrongPenalty,
    unattemptedPenalty,
    rawScore,
  };
}

export function calculateXatGkScore({
  totalQuestions = DEFAULT_GK_QUESTIONS,
  correct,
  wrong,
}: XatGkInput): XatGkResult {
  const safeTotal = Math.max(0, Math.floor(totalQuestions));
  const clampedCorrect = Math.max(0, Math.min(safeTotal, Math.floor(correct || 0)));
  const clampedWrong = Math.max(0, Math.min(safeTotal - clampedCorrect, Math.floor(wrong || 0)));
  const unattempted = safeTotal - clampedCorrect - clampedWrong;

  return {
    totalQuestions: safeTotal,
    correct: clampedCorrect,
    wrong: clampedWrong,
    unattempted,
    rawScore: clampedCorrect,
  };
}
