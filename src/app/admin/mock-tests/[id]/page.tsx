'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Upload,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Rocket,
  FileText,
} from 'lucide-react';

type WizardStep = 'UPLOAD' | 'EXTRACT' | 'REVIEW' | 'PREVIEW';

interface DraftQuestion {
  id: string;
  job_id: string;
  question_number: number;
  section_id: string | null;
  section_name: string | null;
  type: 'SINGLE_CORRECT' | 'MULTIPLE_CORRECT' | 'NUMERICAL';
  prompt_md: string;
  options_json: Array<{ key: string; text_md: string }> | null;
  correct_answer_json: unknown;
  explanation_md: string | null;
  marks_positive: number;
  marks_negative: number;
  source_page: number;
  order_index: number;
  flags: string[];
}

interface ExtractionJob {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  progress_pct: number;
  error_message: string | null;
  retry_count: number;
  max_retries: number;
}

interface Section {
  id: string;
  name: string;
}

export default function MockTestWizardPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const mockTestId = params.id;

  const [step, setStep] = useState<WizardStep>('UPLOAD');
  const [title, setTitle] = useState('Mock Test');
  const [questions, setQuestions] = useState<DraftQuestion[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [job, setJob] = useState<ExtractionJob | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload state
  const [qFile, setQFile] = useState<File | null>(null);
  const [sFile, setSFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Review state
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [flagFilter, setFlagFilter] = useState<string>('ALL');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/mock-tests/${mockTestId}/draft-questions`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to load mock test');
        return;
      }
      setTitle(data.mockTest?.title ?? 'Mock Test');
      setQuestions(data.questions ?? []);
      setSections(data.sections ?? []);
      setJob(data.job ?? null);
      setPdfUrl(data.pdfSignedUrl ?? null);

      if (data.job) {
        if (data.job.status === 'COMPLETED' && (data.questions?.length ?? 0) > 0) {
          setStep((prev) => (prev === 'UPLOAD' ? 'REVIEW' : prev));
        } else if (
          data.job.status === 'PENDING' ||
          data.job.status === 'PROCESSING' ||
          data.job.status === 'FAILED'
        ) {
          setStep('EXTRACT');
        }
      }
    } catch {
      setError('Failed to load wizard data');
    } finally {
      setLoading(false);
    }
  }, [mockTestId]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/mock-tests/${mockTestId}/draft-questions`)
      .then((r) => r.json().then((data) => ({ ok: r.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data.error ?? 'Failed to load mock test');
          return;
        }
        setTitle(data.mockTest?.title ?? 'Mock Test');
        setQuestions(data.questions ?? []);
        setSections(data.sections ?? []);
        setJob(data.job ?? null);
        setPdfUrl(data.pdfSignedUrl ?? null);

        if (data.job) {
          if (data.job.status === 'COMPLETED' && (data.questions?.length ?? 0) > 0) {
            setStep((prev) => (prev === 'UPLOAD' ? 'REVIEW' : prev));
          } else if (
            data.job.status === 'PENDING' ||
            data.job.status === 'PROCESSING' ||
            data.job.status === 'FAILED'
          ) {
            setStep('EXTRACT');
          }
        }
      })
      .catch(() => {
        if (active) setError('Failed to load wizard data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mockTestId]);

  // Poll extraction job when in EXTRACT step
  useEffect(() => {
    if (step !== 'EXTRACT' || !job) return;
    if (job.status === 'COMPLETED' || job.status === 'FAILED') return;

    const timer = setInterval(async () => {
      const res = await fetch(`/api/admin/extraction-jobs?jobId=${job.id}`);
      const data = await res.json();
      if (data.job) {
        setJob(data.job);
        if (data.job.status === 'COMPLETED') {
          await loadData();
          setStep('REVIEW');
        }
      }
    }, 2500);

    return () => clearInterval(timer);
  }, [step, job, loadData]);

  async function uploadToPrivateStorage(file: File, kind: 'questions' | 'solutions') {
    const res = await fetch('/api/admin/upload-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mockTestId,
        kind,
        fileName: file.name,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Failed to get upload URL');

    const putRes = await fetch(data.signedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/pdf' },
      body: file,
    });
    if (!putRes.ok) throw new Error(`Failed to upload ${kind} PDF`);

    return data.path as string;
  }

  async function handleStartExtraction(e: React.FormEvent) {
    e.preventDefault();
    if (!qFile) return;
    setError(null);
    setUploading(true);
    try {
      const questionPdfPath = await uploadToPrivateStorage(qFile, 'questions');
      let solutionPdfPath: string | null = null;
      if (sFile) {
        solutionPdfPath = await uploadToPrivateStorage(sFile, 'solutions');
      }

      const jobRes = await fetch('/api/admin/extraction-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mockTestId,
          questionPdfPath,
          solutionPdfPath,
        }),
      });
      const jobData = await jobRes.json();
      if (!jobRes.ok) throw new Error(jobData.error ?? 'Failed to start job');

      setJob(jobData.job);
      setStep('EXTRACT');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleRetry() {
    if (!job) return;
    setError(null);
    const res = await fetch('/api/admin/extraction-jobs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId: job.id }),
    });
    if (res.ok) {
      setJob({ ...job, status: 'PENDING', progress_pct: 0, error_message: null });
    }
  }

  async function handleSaveQuestion(q: DraftQuestion) {
    setSaving(true);
    try {
      await fetch(`/api/admin/mock-tests/${mockTestId}/draft-questions`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: q.id,
          updates: {
            question_number: q.question_number,
            section_id: q.section_id,
            type: q.type,
            prompt_md: q.prompt_md,
            options_json: q.options_json,
            correct_answer_json: q.correct_answer_json,
            explanation_md: q.explanation_md,
            marks_positive: q.marks_positive,
            marks_negative: q.marks_negative,
            flags: q.flags,
          },
        }),
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleAddQuestion() {
    if (!job) return;
    const res = await fetch(`/api/admin/mock-tests/${mockTestId}/draft-questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: job.id,
        questionNumber: questions.length + 1,
        orderIndex: questions.length,
      }),
    });
    const data = await res.json();
    if (res.ok && data.question) {
      setQuestions((prev) => [...prev, data.question]);
      setSelectedIdx(questions.length);
    }
  }

  async function handleDeleteQuestion(id: string) {
    const res = await fetch(
      `/api/admin/mock-tests/${mockTestId}/draft-questions?questionId=${id}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      setSelectedIdx(0);
    }
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    const copy = [...questions];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setQuestions(copy);
    setSelectedIdx(target);
  }

  async function handlePublish() {
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/mock-tests/${mockTestId}/publish`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to publish');
        return;
      }
      router.push('/admin');
      router.refresh();
    } finally {
      setPublishing(false);
    }
  }

  const filteredQuestions =
    flagFilter === 'ALL'
      ? questions
      : questions.filter((q) => q.flags?.includes(flagFilter));

  const activeQuestion = filteredQuestions[selectedIdx] ?? null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="text-slate-500 hover:text-slate-900 flex items-center gap-1 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Admin
          </Link>
          <span className="text-slate-300">|</span>
          <h1 className="font-semibold text-slate-900">{title}</h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          {(['UPLOAD', 'EXTRACT', 'REVIEW', 'PREVIEW'] as WizardStep[]).map(
            (s, i) => (
              <button
                key={s}
                onClick={() => setStep(s)}
                className={`px-3 py-1.5 rounded-full transition-colors ${
                  step === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {i + 2}. {s}
              </button>
            )
          )}
          <button
            onClick={handlePublish}
            disabled={publishing || questions.length === 0}
            className="ml-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Rocket className="w-3.5 h-3.5" />
            )}
            6. Publish
          </button>
        </div>
      </header>

      {error && (
        <div className="mx-6 mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Step 2: Upload */}
      {step === 'UPLOAD' && (
        <div className="max-w-2xl mx-auto w-full my-10 bg-white rounded-2xl border border-slate-200 p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-1">
            Step 2: Upload PDF(s)
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Upload a Question PDF (with answers &amp; solutions), or upload a
            separate Answer/Solution PDF matched by question number.
          </p>

          <form onSubmit={handleStartExtraction} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Question Paper PDF *
              </label>
              <input
                type="file"
                accept="application/pdf"
                required
                onChange={(e) => setQFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-medium hover:file:bg-indigo-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Separate Answer / Solution PDF (Optional)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setSFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-700 file:font-medium hover:file:bg-slate-200"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !qFile}
              className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              Upload to Private Storage &amp; Extract
            </button>
          </form>
        </div>
      )}

      {/* Step 3: Extract */}
      {step === 'EXTRACT' && job && (
        <div className="max-w-xl mx-auto w-full my-16 bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <FileText className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">
            Step 3: Extracting Questions with Gemini
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Status: <span className="font-medium">{job.status}</span>
          </p>

          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden mb-4">
            <div
              className="bg-indigo-600 h-full transition-all duration-500"
              style={{ width: `${job.progress_pct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mb-6">{job.progress_pct}% complete</p>

          {job.status === 'FAILED' && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {job.error_message ?? 'Extraction failed'}
              </div>
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Extraction ({job.retry_count}/{job.max_retries})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Split-Screen Review */}
      {step === 'REVIEW' && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 h-[calc(100vh-4rem)]">
          {/* Left: Original PDF */}
          <div className="border-r border-slate-200 bg-slate-100 flex flex-col">
            <div className="px-4 py-2 bg-white border-b border-slate-200 text-xs font-medium text-slate-600 flex items-center justify-between">
              <span>Original PDF (Page {activeQuestion?.source_page ?? 1})</span>
            </div>
            {pdfUrl ? (
              <iframe
                src={`${pdfUrl}#page=${activeQuestion?.source_page ?? 1}`}
                className="w-full flex-1"
                title="Original PDF"
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
                No PDF available
              </div>
            )}
          </div>

          {/* Right: Question List & Editor */}
          <div className="flex flex-col bg-white overflow-hidden">
            {/* Toolbar */}
            <div className="p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select
                  value={flagFilter}
                  onChange={(e) => {
                    setFlagFilter(e.target.value);
                    setSelectedIdx(0);
                  }}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300"
                >
                  <option value="ALL">All ({questions.length})</option>
                  <option value="MISSING_ANSWER">Missing Answer</option>
                  <option value="MISSING_OPTIONS">Missing Options</option>
                  <option value="DUPLICATE_NUMBER">Duplicate Number</option>
                  <option value="UNCLEAR_CONTENT">Unclear Content</option>
                </select>
                <button
                  onClick={handleAddQuestion}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              <div className="flex items-center gap-1">
                {filteredQuestions.map((q, idx) => (
                  <button
                    key={q.id}
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-7 h-7 rounded text-xs font-medium ${
                      idx === selectedIdx
                        ? 'bg-indigo-600 text-white'
                        : q.flags?.length > 0
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {q.question_number}
                  </button>
                ))}
              </div>
            </div>

            {/* Editor */}
            {activeQuestion ? (
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      Q{activeQuestion.question_number}
                    </span>
                    {activeQuestion.flags?.map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        {f}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleMove(selectedIdx, -1)}
                      className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleMove(selectedIdx, 1)}
                      className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteQuestion(activeQuestion.id)}
                      className="p-1.5 rounded hover:bg-red-50 text-red-600"
                      title="Delete Question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Section
                    </label>
                    <select
                      value={activeQuestion.section_id ?? ''}
                      onChange={(e) => {
                        const updated = {
                          ...activeQuestion,
                          section_id: e.target.value || null,
                        };
                        setQuestions((prev) =>
                          prev.map((q) => (q.id === updated.id ? updated : q))
                        );
                      }}
                      className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-300"
                    >
                      <option value="">Default Section</option>
                      {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      + Marks
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      value={activeQuestion.marks_positive}
                      onChange={(e) => {
                        const updated = {
                          ...activeQuestion,
                          marks_positive: Number(e.target.value),
                        };
                        setQuestions((prev) =>
                          prev.map((q) => (q.id === updated.id ? updated : q))
                        );
                      }}
                      className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      - Marks
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      value={activeQuestion.marks_negative}
                      onChange={(e) => {
                        const updated = {
                          ...activeQuestion,
                          marks_negative: Number(e.target.value),
                        };
                        setQuestions((prev) =>
                          prev.map((q) => (q.id === updated.id ? updated : q))
                        );
                      }}
                      className="w-full text-xs px-2.5 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Question Text (Markdown + LaTeX)
                  </label>
                  <textarea
                    rows={4}
                    value={activeQuestion.prompt_md}
                    onChange={(e) => {
                      const updated = {
                        ...activeQuestion,
                        prompt_md: e.target.value,
                      };
                      setQuestions((prev) =>
                        prev.map((q) => (q.id === updated.id ? updated : q))
                      );
                    }}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Correct Answer (JSON, e.g. [&quot;A&quot;] or {`{"value": 42}`})
                  </label>
                  <input
                    type="text"
                    value={
                      activeQuestion.correct_answer_json
                        ? JSON.stringify(activeQuestion.correct_answer_json)
                        : ''
                    }
                    onChange={(e) => {
                      let parsed: unknown = null;
                      try {
                        parsed = e.target.value ? JSON.parse(e.target.value) : null;
                      } catch {
                        parsed = e.target.value;
                      }
                      const updated = {
                        ...activeQuestion,
                        correct_answer_json: parsed,
                      };
                      setQuestions((prev) =>
                        prev.map((q) => (q.id === updated.id ? updated : q))
                      );
                    }}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Solution / Explanation (Markdown + LaTeX)
                  </label>
                  <textarea
                    rows={3}
                    value={activeQuestion.explanation_md ?? ''}
                    onChange={(e) => {
                      const updated = {
                        ...activeQuestion,
                        explanation_md: e.target.value,
                      };
                      setQuestions((prev) =>
                        prev.map((q) => (q.id === updated.id ? updated : q))
                      );
                    }}
                    className="w-full text-sm px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleSaveQuestion(activeQuestion)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Save Question
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
                No questions match this filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 5: Student Preview */}
      {step === 'PREVIEW' && (
        <div className="max-w-4xl mx-auto w-full my-8 bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Student Preview — {title}
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {questions.length} Questions
            </span>
          </div>

          <div className="space-y-6">
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">
                    Question {q.question_number}
                  </span>
                  <span>
                    +{q.marks_positive} / -{q.marks_negative}
                  </span>
                </div>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">
                  {q.prompt_md}
                </p>
                {q.options_json && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options_json.map((opt) => (
                      <div
                        key={opt.key}
                        className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700"
                      >
                        <span className="font-semibold mr-2">{opt.key}.</span>
                        {opt.text_md}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
