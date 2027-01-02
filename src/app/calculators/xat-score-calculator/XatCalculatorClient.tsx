'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import QuickLeadModal from '@/components/QuickLeadModal';
import {
  calculateXatGkScore,
  calculateXatPart1Score,
  DEFAULT_GK_QUESTIONS,
  DEFAULT_PART1_QUESTIONS,
  FREE_UNATTEMPTED_LIMIT,
} from '@/lib/xat-score';

type InputMode = 'url' | 'html' | 'manual';

export function XatCalculatorClient() {
  const [mode, setMode] = useState<InputMode>('manual');
  const [responseUrl, setResponseUrl] = useState('');
  const [htmlSource, setHtmlSource] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseSuccess, setParseSuccess] = useState<string | null>(null);

  const [part1Correct, setPart1Correct] = useState(0);
  const [part1Wrong, setPart1Wrong] = useState(0);
  const [gkCorrect, setGkCorrect] = useState(0);
  const [gkWrong, setGkWrong] = useState(0);

  const [scoreUnlocked, setScoreUnlocked] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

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

  const crmTargetExam = `XAT 2027 | Part 1: ${part1.rawScore.toFixed(2)}, GK: ${gk.rawScore}`;

  function resetAll() {
    setPart1Correct(0);
    setPart1Wrong(0);
    setGkCorrect(0);
    setGkWrong(0);
    setResponseUrl('');
    setHtmlSource('');
    setParseError(null);
    setParseSuccess(null);
    setScoreUnlocked(false);
  }

  async function handleParse(e: React.FormEvent) {
    e.preventDefault();
    setParseError(null);
    setParseSuccess(null);
    setParsing(true);
    try {
      const res = await fetch('/api/calculators/parse-response-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'url' ? { url: responseUrl } : { html: htmlSource }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to parse response sheet');
      const counts = data.counts as Record<string, { correct: number; wrong: number }>;
      const totalC = Object.values(counts).reduce((acc, s) => acc + s.correct, 0);
      const totalW = Object.values(counts).reduce((acc, s) => acc + s.wrong, 0);

      const clampedC = Math.min(DEFAULT_PART1_QUESTIONS, totalC);
      const clampedW = Math.min(DEFAULT_PART1_QUESTIONS - clampedC, totalW);
      setPart1Correct(clampedC);
      setPart1Wrong(clampedW);
      setParseSuccess(`Parsed ${data.totalParsed} questions successfully.`);
      if (!scoreUnlocked) setShowLeadModal(true);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Failed to parse');
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {(['manual', 'url', 'html'] as InputMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === m
                  ? 'bg-white text-[#0B1020] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1020]'
              }`}
            >
              {m === 'manual' ? 'Manual Entry' : m === 'url' ? 'Paste URL' : 'Paste HTML'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {mode !== 'manual' && (
        <form onSubmit={handleParse} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          {mode === 'url' ? (
            <div>
              <label htmlFor="response-url" className="block text-xs font-semibold text-[#0B1020]">
                Response Sheet URL
              </label>
              <input
                id="response-url"
                type="url"
                required
                placeholder="https://..."
                value={responseUrl}
                onChange={(e) => setResponseUrl(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0B1020] outline-none focus:border-[#4F46E5]"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="response-html" className="block text-xs font-semibold text-[#0B1020]">
                Paste Response Sheet HTML
              </label>
              <textarea
                id="response-html"
                required
                rows={4}
                placeholder="Paste your response sheet HTML source here..."
                value={htmlSource}
                onChange={(e) => setHtmlSource(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#0B1020] outline-none focus:border-[#4F46E5]"
              />
            </div>
          )}

          {parseError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {parseError}
            </div>
          )}
          {parseSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              {parseSuccess}
            </div>
          )}

          <button
            type="submit"
            disabled={parsing}
            className="w-full rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:opacity-50"
          >
            {parsing ? 'Parsing...' : 'Parse & Check Score'}
          </button>
        </form>
      )}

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
      </section>

      {!scoreUnlocked ? (
        <button
          type="button"
          onClick={() => setShowLeadModal(true)}
          className="w-full rounded-xl bg-[#0B1020] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          Check My XAT 2027 Score
        </button>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Part 1 Blanks</div>
              <div className="mt-0.5 text-lg font-bold text-[#0B1020]">{part1.unattempted}</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Wrong Penalty</div>
              <div className="mt-0.5 text-lg font-bold text-rose-600">-{part1.wrongPenalty.toFixed(2)}</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Blank Penalty</div>
              <div className="mt-0.5 text-lg font-bold text-amber-600">-{part1.unattemptedPenalty.toFixed(2)}</div>
            </div>
            <div className="rounded-lg bg-[#0B1020] p-3 text-white">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">Part 1 Score</div>
              <div className="mt-0.5 text-lg font-extrabold">{part1.rawScore.toFixed(2)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">GK Unattempted</div>
              <div className="mt-0.5 text-lg font-bold text-[#0B1020]">{gk.unattempted}</div>
            </div>
            <div className="rounded-lg bg-[#4F46E5] p-3 text-white">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-100">GK Score</div>
              <div className="mt-0.5 text-lg font-extrabold">{gk.rawScore} / {DEFAULT_GK_QUESTIONS}</div>
            </div>
          </div>
        </div>
      )}

      {showLeadModal && (
        <QuickLeadModal
          title="Unlock Your XAT 2027 Score"
          subtitle="Enter your name, mobile number, email, and location to view your XAT 2027 raw score."
          submitLabel="View My Score"
          targetExam={crmTargetExam}
          onSuccess={() => {
            setScoreUnlocked(true);
            setShowLeadModal(false);
          }}
          onClose={() => setShowLeadModal(false)}
        />
      )}
    </div>
  );
}
