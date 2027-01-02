import assert from "node:assert/strict";
import test from "node:test";
import { calculateXatGkScore, calculateXatPart1Score } from "./xat-score.ts";

test("Part 1: 12 unattempted questions incur zero unattempted penalty", () => {
  // 75 total: 55 correct, 8 wrong => 12 unattempted
  const result = calculateXatPart1Score({
    totalQuestions: 75,
    correct: 55,
    wrong: 8,
  });

  assert.equal(result.unattempted, 12);
  assert.equal(result.penalizedUnattempted, 0);
  assert.equal(result.unattemptedPenalty, 0);
  assert.equal(result.wrongPenalty, 2);
  assert.equal(result.rawScore, 53);
});

test("Part 1: 13 unattempted questions incur -0.10 penalty for the 13th blank", () => {
  // 75 total: 54 correct, 8 wrong => 13 unattempted
  const result = calculateXatPart1Score({
    totalQuestions: 75,
    correct: 54,
    wrong: 8,
  });

  assert.equal(result.unattempted, 13);
  assert.equal(result.penalizedUnattempted, 1);
  assert.equal(result.unattemptedPenalty, 0.1);
  assert.equal(result.wrongPenalty, 2);
  assert.equal(result.rawScore, 51.9);
});

test("GK: no negative marking for wrong or unattempted questions", () => {
  const result = calculateXatGkScore({
    totalQuestions: 20,
    correct: 9,
    wrong: 7,
  });

  assert.equal(result.unattempted, 4);
  assert.equal(result.rawScore, 9);
});
