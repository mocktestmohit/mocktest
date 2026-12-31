'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Loader2, Clock, Lock, Calculator } from 'lucide-react';

interface ExamSection {
  id: string;
  name: string;
  question_count: number;
  duration_sec: number | null;
}

interface ExamTemplate {
  id: string;
  version: number;
  status: string;
  total_duration_sec: number;
  sectional_time_lock: boolean;
  calculator_enabled: boolean;
  instructions_md: string;
  exam_sections: ExamSection[];
}

interface Exam {
  id: string;
  name: string;
  slug: string;
  exam_templates: ExamTemplate[];
}

export default function NewMockTestPage() {
  const router = useRouter();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [title, setTitle] = useState('');
  const [isFree, setIsFree] = useState(true);

  useEffect(() => {
    fetch('/api/admin/exams')
      .then((r) => r.json())
      .then((data) => {
        const list: Exam[] = data.exams ?? [];
        setExams(list);
        if (list.length > 0) {
          setSelectedExamId(list[0].id);
          if (list[0].exam_templates?.length > 0) {
            setSelectedTemplateId(list[0].exam_templates[0].id);
          }
        }
      })
      .catch(() => setError('Failed to load exams'))
      .finally(() => setLoading(false));
  }, []);

  const currentExam = exams.find((e) => e.id === selectedExamId);
  const currentTemplate = currentExam?.exam_templates?.find(
    (t) => t.id === selectedTemplateId
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/mock-tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exam_id: selectedExamId,
          template_id: selectedTemplateId,
          title,
          is_free: isFree,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to create mock test');
        return;
      }
      router.push(`/admin/mock-tests/${data.mockTest.id}`);
    } catch {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-6">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 p-8">
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Step 1 of 6 — Mock Test Details
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Configure Mock Test
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Select an exam to prefill sections, duration, and rules from its
              template.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : (
            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Exam
                </label>
                <select
                  value={selectedExamId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedExamId(id);
                    const ex = exams.find((x) => x.id === id);
                    setSelectedTemplateId(ex?.exam_templates?.[0]?.id ?? '');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900"
                  required
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Mock Test Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. JEE Main Full Mock Test #1"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="isFree"
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => setIsFree(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                />
                <label htmlFor="isFree" className="text-sm text-slate-700">
                  Free mock test (accessible to all verified leads)
                </label>
              </div>

              {currentTemplate && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-500 uppercase">
                    Prefilled from Exam Template (v{currentTemplate.version})
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {Math.round(currentTemplate.total_duration_sec / 60)} mins
                    </div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <Lock className="w-4 h-4 text-slate-400" />
                      {currentTemplate.sectional_time_lock
                        ? 'Sectional Lock On'
                        : 'No Sectional Lock'}
                    </div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <Calculator className="w-4 h-4 text-slate-400" />
                      {currentTemplate.calculator_enabled
                        ? 'Calculator On'
                        : 'No Calculator'}
                    </div>
                  </div>
                  {currentTemplate.exam_sections?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {currentTemplate.exam_sections.map((sec) => (
                        <span
                          key={sec.id}
                          className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700"
                        >
                          {sec.name} ({sec.question_count} Qs)
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || !selectedTemplateId}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save &amp; Continue to Upload
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
