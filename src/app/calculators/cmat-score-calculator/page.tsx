'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import QuickLeadModal from '@/components/QuickLeadModal';

const SECTIONS = [
  { key: 'qt', name: 'Quantitative Techniques & DI', maxQ: 20 },
  { key: 'lr', name: 'Logical Reasoning', maxQ: 20 },
  { key: 'lc', name: 'Language Comprehension', maxQ: 20 },
  { key: 'ga', name: 'General Awareness', maxQ: 20 },
  { key: 'ie', name: 'Innovation & Entrepreneurship', maxQ: 20 },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

function getPercentileAndColleges(score: number) {
  if (score >= 340) {
    return {
      percentile: '99.90+ %ile',
      colleges: ['JBIMS Mumbai', 'SIMSREE Mumbai', 'PUMBA Pune'],
    };
  }
  if (score >= 300) {
    return {
      percentile: '99.00 – 99.89 %ile',
      colleges: ['KJ Somaiya', 'Great Lakes Chennai', 'GIM Goa', 'Welingkar Mumbai'],
    };
  }
  if (score >= 260) {
    return {
      percentile: '95.00 – 98.99 %ile',
      colleges: ['BIMTECH Greater Noida', 'XIME Bangalore', 'NIA Pune', 'IFMR GSB'],
    };
  }
  if (score >= 220) {
    return {
      percentile: '85.00 – 94.99 %ile',
      colleges: ['Jaipuria Noida', 'NDIM Delhi', 'ISMS Pune', 'FOSTIIMA Delhi'],
    };
  }
  if (score >= 180) {
    return {
      percentile: '70.00 – 84.99 %ile',
      colleges: ['Regional AICTE-approved MBA/PGDM Colleges'],
    };
  }
  return {
    percentile: 'Below 70 %ile',
    colleges: ['Consider retaking or targeting state-level counselling'],
  };
}

type InputMode = 'url' | 'html' | 'manual';

export default function CmatScoreCalculatorPage() {
  const [mode, setMode] = useState<InputMode>('manual');
  const [responseUrl, setResponseUrl] = useState('');
  const [htmlSource, setHtmlSource] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseSuccess, setParseSuccess] = useState<string | null>(null);
  const [scoreUnlocked, setScoreUnlocked] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  const [inputs, setInputs] = useState<Record<SectionKey, { correct: number; wrong: number }>>({
    qt: { correct: 0, wrong: 0 },
    lr: { correct: 0, wrong: 0 },
    lc: { correct: 0, wrong: 0 },
    ga: { correct: 0, wrong: 0 },
    ie: { correct: 0, wrong: 0 },
  });

  function updateSection(key: SectionKey, field: 'correct' | 'wrong', value: number) {
    setInputs((prev) => {
      const curr = prev[key];
      const nextVal = Math.max(0, Math.min(20, value));
      if (field === 'correct') {
        const wrong = Math.min(curr.wrong, 20 - nextVal);
        return { ...prev, [key]: { correct: nextVal, wrong } };
      }
      const wrong = Math.min(nextVal, 20 - curr.correct);
      return { ...prev, [key]: { ...curr, wrong } };
    });
  }

  function resetAll() {
    setParseError(null);
    setParseSuccess(null);
    setResponseUrl('');
    setHtmlSource('');
    setInputs({
      qt: { correct: 0, wrong: 0 },
      lr: { correct: 0, wrong: 0 },
      lc: { correct: 0, wrong: 0 },
      ga: { correct: 0, wrong: 0 },
      ie: { correct: 0, wrong: 0 },
    });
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
      setInputs(data.counts);
      setParseSuccess(`Parsed ${data.totalParsed} questions successfully.`);
      if (!scoreUnlocked) setShowLeadModal(true);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Failed to parse');
    } finally {
      setParsing(false);
    }
  }

  const sectionResults = SECTIONS.map((s) => {
    const { correct, wrong } = inputs[s.key];
    const attempted = correct + wrong;
    const score = correct * 4 - wrong * 1;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return { ...s, correct, wrong, attempted, score, accuracy };
  });

  const totalCorrect = sectionResults.reduce((acc, r) => acc + r.correct, 0);
  const totalWrong = sectionResults.reduce((acc, r) => acc + r.wrong, 0);
  const totalAttempted = totalCorrect + totalWrong;
  const totalScore = totalCorrect * 4 - totalWrong * 1;
  const overallAccuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
  const { percentile, colleges } = getPercentileAndColleges(totalScore);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-4xl bg-white rounded-2xl border border-[#E8EAF2] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/calculators"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
            >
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

          <h1 className="mt-3 font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1020]">
            CMAT Score &amp; Percentile Calculator
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            5 Sections • 20 Questions each (100 Total) • +4 Correct • -1 Wrong • Max 400 Marks
          </p>

          {/* 3 Input Mode Tabs */}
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
                placeholder="Paste your CMAT NTA Response Sheet URL..."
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
                placeholder="Paste your CMAT Response Sheet HTML source here (Ctrl+U / Cmd+Option+U -> Copy All)..."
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

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4">Section (20 Qs)</th>
                  <th className="py-2.5 px-2">Correct</th>
                  <th className="py-2.5 px-2">Wrong</th>
                  <th className="py-2.5 px-2">Score (/80)</th>
                  <th className="py-2.5 pl-2">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sectionResults.map((r) => (
                  <tr key={r.key}>
                    <td className="py-3 pr-4 font-medium text-slate-900">{r.name}</td>
                    <td className="py-3 px-2">
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={r.correct}
                        onChange={(e) => updateSection(r.key, 'correct', Number(e.target.value) || 0)}
                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={r.wrong}
                        onChange={(e) => updateSection(r.key, 'wrong', Number(e.target.value) || 0)}
                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                      />
                    </td>
                    <td className="py-3 px-2 font-bold text-[#4F46E5]">{r.score}</td>
                    <td className="py-3 pl-2 text-slate-600">{r.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!scoreUnlocked ? (
            <div className="mt-8 rounded-xl border border-indigo-200 bg-[#EEF2FF] p-6 text-center">
              <p className="text-sm font-semibold text-[#0B1020]">
                Your CMAT score &amp; percentile report is ready!
              </p>
              <p className="text-xs text-[#475569] mt-1">
                Enter your name, mobile number, email, and location to unlock your score &amp; expected colleges.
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
            <>
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl bg-[#EEF2FF] p-5 text-center">
                <div>
                  <p className="text-xs text-[#475569]">Total Score</p>
                  <p className="text-2xl font-extrabold text-[#4F46E5]">{totalScore} / 400</p>
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Attempted</p>
                  <p className="text-2xl font-bold text-[#0B1020]">{totalAttempted} / 100</p>
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Accuracy</p>
                  <p className="text-2xl font-bold text-[#0B1020]">{overallAccuracy}%</p>
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Est. Percentile</p>
                  <p className="text-lg font-extrabold text-emerald-700 mt-1">{percentile}</p>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 p-4">
                <h2 className="text-sm font-bold text-slate-900">Expected Colleges at {percentile}</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {colleges.map((c) => (
                    <span
                      key={c}
                      className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
      {showLeadModal && (
        <QuickLeadModal
          title="Unlock Your CMAT Score & Percentile"
          subtitle="Enter your details to view your calculated score and expected colleges."
          submitLabel="View My Score"
          targetExam={`CMAT Score Calculator (${totalScore}/400)`}
          onSuccess={() => {
            setShowLeadModal(false);
            setScoreUnlocked(true);
          }}
        />
      )}
    </>
  );
}
