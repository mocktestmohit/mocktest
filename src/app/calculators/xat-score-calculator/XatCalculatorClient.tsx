'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  calculateXatGkScore,
  calculateXatPart1Score,
  DEFAULT_GK_QUESTIONS,
  DEFAULT_PART1_QUESTIONS,
  FREE_UNATTEMPTED_LIMIT,
} from '@/lib/xat-score';

export function XatCalculatorClient() {
  const [part1Correct, setPart1Correct] = useState(0);
  const [part1Wrong, setPart1Wrong] = useState(0);
  const [gkCorrect, setGkCorrect] = useState(0);
  const [gkWrong, setGkWrong] = useState(0);

  const part1 = calculateXatPart1Score({
    totalQuestions: DEFAULT_PART1_QUESTIONS,
    correct: part1Correct,
    wrong: part1Wrong,
  });

  const gk = calculateXatGkScore({
    totalQuestions: DEFAULT_GK_QUESTIONS,
    correct: gkCorrect,
    wrong: gkWrong,
  });

  function resetAll() {
    setPart1Correct(0);
    setPart1Wrong(0);
    setGkCorrect(0);
    setGkWrong(0);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Part 1 */}
      <section aria-labelledby="part1-heading" className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="part1-heading" className="font-heading text-base font-bold text-[#0B1020]">
            Part 1 (VALR, DM, QA &amp; DI — {DEFAULT_PART1_QUESTIONS} Questions)
          </h2>
          <span className="text-xs font-medium text-slate-500">
            +1 correct • -0.25 wrong • -0.10/blank after {FREE_UNATTEMPTED_LIMIT}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="part1-correct" className="block text-xs font-semibold text-[#0B1020]">
              Part 1 Correct Answers
            </label>
            <input
              id="part1-correct"
              type="number"
              inputMode="numeric"
              min={0}
              max={DEFAULT_PART1_QUESTIONS}
              value={part1.correct}
              onChange={(e) => setPart1Correct(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base font-semibold text-[#0B1020] outline-none focus:border-[#4F46E5]"
            />
          </div>
          <div>
            <label htmlFor="part1-wrong" className="block text-xs font-semibold text-[#0B1020]">
              Part 1 Wrong Answers
            </label>
            <input
              id="part1-wrong"
              type="number"
              inputMode="numeric"
              min={0}
              max={DEFAULT_PART1_QUESTIONS - part1.correct}
              value={part1.wrong}
              onChange={(e) => setPart1Wrong(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base font-semibold text-[#0B1020] outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-white p-3 border border-slate-200">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Unattempted</div>
            <div className="mt-0.5 text-lg font-bold text-[#0B1020]">{part1.unattempted}</div>
          </div>
          <div className="rounded-lg bg-white p-3 border border-slate-200">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Wrong Penalty</div>
            <div className="mt-0.5 text-lg font-bold text-rose-600">-{part1.wrongPenalty.toFixed(2)}</div>
          </div>
          <div className="rounded-lg bg-white p-3 border border-slate-200">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Blank Penalty</div>
            <div className="mt-0.5 text-lg font-bold text-amber-600">-{part1.unattemptedPenalty.toFixed(2)}</div>
          </div>
          <div className="rounded-lg bg-[#0B1020] p-3 text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">Part 1 Score</div>
            <div className="mt-0.5 text-lg font-extrabold">{part1.rawScore.toFixed(2)}</div>
          </div>
        </div>
      </section>

      {/* GK (Part 2) */}
      <section aria-labelledby="gk-heading" className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="gk-heading" className="font-heading text-base font-bold text-[#0B1020]">
            General Knowledge (GK — {DEFAULT_GK_QUESTIONS} Questions)
          </h2>
          <span className="text-xs font-medium text-slate-500">
            +1 correct • No negative marking • Shown separately
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gk-correct" className="block text-xs font-semibold text-[#0B1020]">
              GK Correct Answers
            </label>
            <input
              id="gk-correct"
              type="number"
              inputMode="numeric"
              min={0}
              max={DEFAULT_GK_QUESTIONS}
              value={gk.correct}
              onChange={(e) => setGkCorrect(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base font-semibold text-[#0B1020] outline-none focus:border-[#4F46E5]"
            />
          </div>
          <div>
            <label htmlFor="gk-wrong" className="block text-xs font-semibold text-[#0B1020]">
              GK Wrong Answers (0 penalty)
            </label>
            <input
              id="gk-wrong"
              type="number"
              inputMode="numeric"
              min={0}
              max={DEFAULT_GK_QUESTIONS - gk.correct}
              value={gk.wrong}
              onChange={(e) => setGkWrong(Number(e.target.value) || 0)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base font-semibold text-[#0B1020] outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-white p-3 border border-slate-200">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">GK Unattempted</div>
            <div className="mt-0.5 text-lg font-bold text-[#0B1020]">{gk.unattempted}</div>
          </div>
          <div className="rounded-lg bg-[#4F46E5] p-3 text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-100">GK Score</div>
            <div className="mt-0.5 text-lg font-extrabold">{gk.rawScore} / {DEFAULT_GK_QUESTIONS}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
