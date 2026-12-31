'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import QuickLeadModal from '@/components/QuickLeadModal';

type InputMode = 'url' | 'html' | 'manual';

function estimateXatPercentile(score: number): string {
  if (score >= 42) return '99.5+ %ile';
  if (score >= 35) return '95.0 – 99.4 %ile';
  if (score >= 28) return '85.0 – 94.9 %ile';
  if (score >= 22) return '70.0 – 84.9 %ile';
  return 'Below 70 %ile';
}

export default function XatScoreCalculatorPage() {
  const [mode, setMode] = useState<InputMode>('manual');
  const [responseUrl, setResponseUrl] = useState('');
  const [htmlSource, setHtmlSource] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseSuccess, setParseSuccess] = useState<string | null>(null);
  const [scoreUnlocked, setScoreUnlocked] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);

  const clampedCorrect = Math.max(0, Math.min(95, correct));
  const clampedWrong = Math.max(0, Math.min(95 - clampedCorrect, wrong));
  const unattempted = 95 - clampedCorrect - clampedWrong;
  const unattemptedPenalty = Math.max(0, unattempted - 8) * 0.1;
  const rawScore = Number((clampedCorrect * 1 - clampedWrong * 0.25 - unattemptedPenalty).toFixed(2));

  function resetAll() {
    setCorrect(0);
    setWrong(0);
    setResponseUrl('');
    setHtmlSource('');
    setParseError(null);
    setParseSuccess(null);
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
      const totalC = Object.values(data.counts as Record<string, { correct: number; wrong: number }>).reduce(
        (acc, s) => acc + s.correct,
        0
      );
      const totalW = Object.values(data.counts as Record<string, { correct: number; wrong: number }>).reduce(
        (acc, s) => acc + s.wrong,
        0
      );
      setCorrect(Math.min(95, totalC));
      setWrong(Math.min(95 - Math.min(95, totalC), totalW));
      setParseSuccess(`Parsed ${data.totalParsed} questions successfully.`);
      if (!scoreUnlocked) setShowLeadModal(true);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Failed to parse');
    } finally {
      setParsing(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl bg-white rounded-2xl border border-[#E8EAF2] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <Link href="/calculators" className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> All Calculators
            </Link>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <h1 className="mt-3 font-heading text-2xl font-extrabold text-[#0B1020]">XAT Score &amp; Percentile Calculator</h1>
          <p className="text-sm text-[#475569] mt-1">
            95 Questions • +1 Correct • -0.25 Wrong • -0.10 per unattempted beyond 8
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { key: 'url' as const, label: '⚡ Response Sheet URL' },
              { key: 'html' as const, label: '📄 Paste HTML Source' },
              { key: 'manual' as const, label: '✏️ Enter Marks Manually' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setMode(t.key)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  mode === t.key
                    ? 'bg-[#4F46E5] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {parseError && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
              {parseError}
            </div>
          )}
          {parseSuccess && (
            <div className="mt-4 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-700">
              {parseSuccess}
            </div>
          )}

          {mode === 'url' && (
            <form onSubmit={handleParse} className="mt-5 flex flex-col sm:flex-row gap-3">
              <input
                type="url"
                required
                value={responseUrl}
                onChange={(e) => setResponseUrl(e.target.value)}
                placeholder="Paste your XAT Response Sheet URL..."
                className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={parsing}
                className="rounded-lg bg-[#4F46E5] text-white px-5 py-2.5 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
              >
                {parsing ? 'Parsing...' : 'Calculate Score'}
              </button>
            </form>
          )}

          {mode === 'html' && (
            <form onSubmit={handleParse} className="mt-5 space-y-3">
              <textarea
                rows={5}
                required
                value={htmlSource}
                onChange={(e) => setHtmlSource(e.target.value)}
                placeholder="Paste your XAT Response Sheet HTML source here..."
                className="w-full rounded-lg border border-slate-300 p-3 text-xs font-mono"
              />
              <button
                type="submit"
                disabled={parsing}
                className="rounded-lg bg-[#4F46E5] text-white px-5 py-2.5 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
              >
                {parsing ? 'Parsing...' : 'Parse HTML & Calculate'}
              </button>
            </form>
          )}

          {mode === 'manual' && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Correct Answers (0–95)</label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={correct}
                  onChange={(e) => setCorrect(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Wrong Answers</label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={wrong}
                  onChange={(e) => setWrong(Number(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {!scoreUnlocked ? (
            <div className="mt-8 rounded-xl border border-indigo-200 bg-[#EEF2FF] p-6 text-center">
              <p className="text-sm font-semibold text-[#0B1020]">Your XAT score &amp; percentile report is ready!</p>
              <p className="text-xs text-[#475569] mt-1">
                Enter your name, mobile number, email, and location to unlock your score.
              </p>
              <button
                type="button"
                onClick={() => setShowLeadModal(true)}
                className="mt-4 rounded-xl bg-[#4F46E5] text-white px-6 py-2.5 text-sm font-bold hover:bg-indigo-700"
              >
                Unlock Score &amp; Percentile
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-3 gap-4 rounded-xl bg-[#EEF2FF] p-5 text-center">
              <div>
                <p className="text-xs text-[#475569]">Net Score</p>
                <p className="text-2xl font-extrabold text-[#4F46E5]">{rawScore}</p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Unattempted Penalty</p>
                <p className="text-2xl font-bold text-[#0B1020]">-{unattemptedPenalty.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Est. Percentile</p>
                <p className="text-lg font-bold text-emerald-700 mt-1">{estimateXatPercentile(rawScore)}</p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      {showLeadModal && (
        <QuickLeadModal
          title="Unlock Your XAT Score & Percentile"
          subtitle="Enter your details to view your calculated score and percentile."
          submitLabel="View My Score"
          targetExam={`XAT Score Calculator (${rawScore})`}
          onSuccess={() => {
            setShowLeadModal(false);
            setScoreUnlocked(true);
          }}
        />
      )}
    </>
  );
}
