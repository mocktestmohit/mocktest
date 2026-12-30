"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Calculator,
  Clock,
  Grid,
  ShieldAlert,
  WifiOff,
  X,
} from "lucide-react";
import type { SanitizedQuestion } from "@/lib/sample-questions";
import type {
  AttemptResponseRecord,
  QuestionPaletteStatus,
} from "@/lib/attempts-store";
import { MathText } from "./MathText";

function formatTime(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ExamScreenClient({ mockSlug }: { mockSlug: string }) {
  const router = useRouter();
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SanitizedQuestion[]>([]);
  const [responses, setResponses] = useState<
    Record<string, AttemptResponseRecord>
  >({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [serverEndAt, setServerEndAt] = useState<number>(0);
  const [remainingMs, setRemainingMs] = useState<number>(0);

  const [cancelledReason, setCancelledReason] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcInput, setCalcInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hadFullscreenRef = useRef(false);
  const violationTriggeredRef = useRef(false);
  const questionEnteredAtRef = useRef<number>(0);

  // Start or resume attempt
  useEffect(() => {
    const savedToken =
      typeof window !== "undefined"
        ? sessionStorage.getItem(`pp_token_${mockSlug}`)
        : null;

    fetch("/api/attempts/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mockSlug, sessionToken: savedToken }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) {
          setErrorMsg(d.error || "Unable to start test.");
          return;
        }
        setAttemptId(d.attemptId);
        setSessionToken(d.sessionToken);
        sessionStorage.setItem(`pp_token_${mockSlug}`, d.sessionToken);
        setQuestions(d.questions || []);
        setResponses(d.responses || {});
        setServerEndAt(d.serverEndAt);
        setRemainingMs(Math.max(0, d.serverEndAt - Date.now()));

        // Request fullscreen where supported (gracefully skip on iPhone Safari)
        try {
          if (document.documentElement.requestFullscreen) {
            document.documentElement
              .requestFullscreen()
              .then(() => {
                hadFullscreenRef.current = true;
              })
              .catch(() => {});
          }
        } catch {
          // Ignore on unsupported browsers
        }
      })
      .catch(() => setErrorMsg("Network error starting exam."));
  }, [mockSlug]);

  const triggerViolation = useCallback(
    async (
      violationType: "TAB_SWITCH" | "BLUR" | "FULLSCREEN_EXIT" | "MULTI_SESSION"
    ) => {
      if (violationTriggeredRef.current || !attemptId || !sessionToken) return;
      violationTriggeredRef.current = true;
      setCancelledReason(
        `Your exam attempt was immediately cancelled due to: ${violationType.replace(
          "_",
          " "
        )}.`
      );
      try {
        await fetch("/api/attempts/violate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attemptId, sessionToken, violationType }),
        });
      } catch {
        // Server will also reject further saves
      }
    },
    [attemptId, sessionToken]
  );

  // Anti-cheating event listeners
  useEffect(() => {
    if (!attemptId || cancelledReason) return;

    const onVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation("TAB_SWITCH");
      }
    };
    const onBlur = () => {
      triggerViolation("BLUR");
    };
    const onFullscreenChange = () => {
      if (hadFullscreenRef.current && !document.fullscreenElement) {
        triggerViolation("FULLSCREEN_EXIT");
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [attemptId, cancelledReason, triggerViolation]);

  // Offline / Online sync
  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => {
      setIsOffline(false);
      // Flush localStorage queue if any
      const raw = localStorage.getItem(`pp_queue_${attemptId}`);
      if (raw && attemptId && sessionToken) {
        const items = JSON.parse(raw) as AttemptResponseRecord[];
        Promise.all(
          items.map((item) =>
            fetch("/api/attempts/save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ attemptId, sessionToken, ...item }),
            })
          )
        ).then(() => localStorage.removeItem(`pp_queue_${attemptId}`));
      }
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, [attemptId, sessionToken]);

  const handleSubmit = useCallback(async () => {
    if (!attemptId || !sessionToken || submitting || cancelledReason) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/attempts/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, sessionToken }),
      });
      const data = await res.json();
      if (res.ok) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        router.push(`/results/${data.attemptId}`);
      } else {
        setErrorMsg(data.error || "Failed to submit.");
        setSubmitting(false);
      }
    } catch {
      setErrorMsg("Network error submitting test.");
      setSubmitting(false);
    }
  }, [attemptId, sessionToken, submitting, cancelledReason, router]);

  // Server-controlled countdown timer
  useEffect(() => {
    if (!serverEndAt || cancelledReason) return;
    const interval = setInterval(() => {
      const diff = serverEndAt - Date.now();
      if (diff <= 0) {
        setRemainingMs(0);
        clearInterval(interval);
        handleSubmit();
      } else {
        setRemainingMs(diff);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [serverEndAt, cancelledReason, handleSubmit]);

  const currentQ = questions[currentIndex];
  const currentResp = currentQ ? responses[currentQ.id] : undefined;

  async function saveResponse(
    qId: string,
    status: QuestionPaletteStatus,
    response: string | string[] | null
  ) {
    const spent = Math.round((Date.now() - questionEnteredAtRef.current) / 1000);
    const prevSpent = responses[qId]?.timeSpentSec || 0;
    const record: AttemptResponseRecord = {
      questionId: qId,
      status,
      response,
      timeSpentSec: prevSpent + spent,
    };
    questionEnteredAtRef.current = Date.now();

    setResponses((prev) => ({ ...prev, [qId]: record }));

    if (!attemptId || !sessionToken) return;
    if (!navigator.onLine) {
      const raw = localStorage.getItem(`pp_queue_${attemptId}`);
      const queue = raw ? (JSON.parse(raw) as AttemptResponseRecord[]) : [];
      queue.push(record);
      localStorage.setItem(`pp_queue_${attemptId}`, JSON.stringify(queue));
      return;
    }

    await fetch("/api/attempts/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, sessionToken, ...record }),
    }).catch(() => {});
  }

  function updateLocalAnswer(val: string | string[] | null) {
    if (!currentQ) return;
    setResponses((prev) => ({
      ...prev,
      [currentQ.id]: {
        questionId: currentQ.id,
        status: prev[currentQ.id]?.status || "NOT_ANSWERED",
        response: val,
        timeSpentSec: prev[currentQ.id]?.timeSpentSec || 0,
      },
    }));
  }

  if (cancelledReason) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
          <h1 className="mt-3 text-xl font-bold text-red-900">
            Attempt Cancelled
          </h1>
          <p className="mt-2 text-sm text-red-800">{cancelledReason}</p>
          <p className="mt-3 text-xs text-red-700">
            This attempt has been locked on the server. No score or rank is
            generated.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="btn-secondary mt-6 w-full"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4">
        <div className="max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center">
          <p className="text-sm font-semibold text-red-600">{errorMsg}</p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="btn-secondary mt-4"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-[#475569]">
        Loading exam environment...
      </div>
    );
  }

  const sections = Array.from(new Set(questions.map((q) => q.sectionName)));

  const paletteColor = (status?: QuestionPaletteStatus) => {
    switch (status) {
      case "ANSWERED":
        return "bg-emerald-600 text-white border-emerald-600";
      case "NOT_ANSWERED":
        return "bg-red-500 text-white border-red-500";
      case "MARKED_FOR_REVIEW":
        return "bg-amber-500 text-white border-amber-500";
      case "ANSWERED_AND_MARKED":
        return "bg-[#4F46E5] text-white border-[#4F46E5]";
      default:
        return "bg-white text-[#0F172A] border-[#CBD5E1]";
    }
  };

  return (
    <div
      onCopy={(e) => e.preventDefault()}
      onPaste={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      className="flex min-h-screen select-none flex-col bg-white text-[#0F172A]"
    >
      {/* Top Bar */}
      <header className="flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {sections.map((sec) => {
            const firstIdx = questions.findIndex((q) => q.sectionName === sec);
            const active = currentQ.sectionName === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setCurrentIndex(firstIdx)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${
                  active
                    ? "bg-[#4F46E5] text-white"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {isOffline && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
              <WifiOff className="h-4 w-4" />
              Offline
            </span>
          )}
          <button
            type="button"
            onClick={() => setCalcOpen((v) => !v)}
            aria-label="Toggle Calculator"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-semibold text-[#0F172A]"
          >
            <Calculator className="h-4 w-4" />
            <span className="hidden sm:inline">Calc</span>
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-mono text-sm font-bold text-[#0F172A]">
            <Clock className="h-4 w-4 text-[#4F46E5]" />
            {formatTime(remainingMs)}
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-semibold lg:hidden"
          >
            <Grid className="h-4 w-4" />
            Palette
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1">
        {/* Question Area */}
        <main className="flex flex-1 flex-col justify-between p-4 sm:p-6">
          <div className="mx-auto w-full max-w-3xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <span className="text-sm font-bold text-[#0F172A]">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-xs font-medium text-[#475569]">
                +{currentQ.marksPositive} / -{currentQ.marksNegative}
              </span>
            </div>

            {currentQ.passageText && (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#0F172A]">
                <p className="mb-1 text-xs font-bold uppercase text-[#475569]">
                  {currentQ.passageTitle}
                </p>
                {currentQ.passageText}
              </div>
            )}

            <div className="mt-5 text-base leading-relaxed text-[#0F172A]">
              <MathText text={currentQ.prompt} />
            </div>

            {/* Options or Numerical Keypad */}
            <div className="mt-6 space-y-3">
              {currentQ.type === "NUMERICAL" ? (
                <div className="max-w-xs space-y-3">
                  <input
                    type="text"
                    readOnly
                    value={String(currentResp?.response || "")}
                    placeholder="Use keypad below"
                    className="h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 font-mono text-lg font-bold text-[#0F172A]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map(
                      (key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            const cur = String(currentResp?.response || "");
                            if (key === "⌫") {
                              updateLocalAnswer(cur.slice(0, -1));
                            } else {
                              updateLocalAnswer(cur + key);
                            }
                          }}
                          className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white text-base font-semibold hover:bg-[#F8FAFC]"
                        >
                          {key}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : (
                currentQ.options?.map((opt) => {
                  const isMulti = currentQ.type === "MULTIPLE_CORRECT";
                  const selected = isMulti
                    ? Array.isArray(currentResp?.response) &&
                      currentResp.response.includes(opt.id)
                    : currentResp?.response === opt.id;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (isMulti) {
                          const prev = Array.isArray(currentResp?.response)
                            ? currentResp.response
                            : [];
                          const next = prev.includes(opt.id)
                            ? prev.filter((x) => x !== opt.id)
                            : [...prev, opt.id];
                          updateLocalAnswer(next);
                        } else {
                          updateLocalAnswer(opt.id);
                        }
                      }}
                      className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                        selected
                          ? "border-[#4F46E5] bg-[#EEF2FF] font-semibold text-[#0F172A]"
                          : "border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-xs font-bold">
                        {opt.id}
                      </span>
                      <MathText text={opt.text} />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mx-auto mt-8 flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.max(0, i - 1))
                }
                disabled={currentIndex === 0}
                className="btn-secondary text-xs disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => {
                  updateLocalAnswer(null);
                  saveResponse(currentQ.id, "NOT_ANSWERED", null);
                }}
                className="btn-secondary text-xs"
              >
                Clear Response
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ans = currentResp?.response ?? null;
                  const hasAns =
                    ans !== null &&
                    ans !== "" &&
                    (!Array.isArray(ans) || ans.length > 0);
                  await saveResponse(
                    currentQ.id,
                    hasAns ? "ANSWERED_AND_MARKED" : "MARKED_FOR_REVIEW",
                    ans
                  );
                  if (currentIndex < questions.length - 1) {
                    setCurrentIndex((i) => i + 1);
                  }
                }}
                className="btn-secondary text-xs"
              >
                Mark for Review
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  const ans = currentResp?.response ?? null;
                  const hasAns =
                    ans !== null &&
                    ans !== "" &&
                    (!Array.isArray(ans) || ans.length > 0);
                  await saveResponse(
                    currentQ.id,
                    hasAns ? "ANSWERED" : "NOT_ANSWERED",
                    ans
                  );
                  if (currentIndex < questions.length - 1) {
                    setCurrentIndex((i) => i + 1);
                  }
                }}
                className="btn-primary text-xs"
              >
                Save &amp; Next
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="min-h-[44px] rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </main>

        {/* Desktop Question Palette */}
        <aside className="hidden w-72 border-l border-[#E2E8F0] bg-[#F8FAFC] p-4 lg:block">
          <h2 className="text-sm font-bold text-[#0F172A]">Question Palette</h2>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-10 rounded-lg border text-xs font-bold ${paletteColor(
                  responses[q.id]?.status
                )} ${idx === currentIndex ? "ring-2 ring-[#4F46E5]" : ""}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* Mobile Palette Bottom Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/30 lg:hidden">
          <div className="w-full rounded-t-2xl bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Question Palette
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setDrawerOpen(false);
                  }}
                  className={`h-11 rounded-lg border text-xs font-bold ${paletteColor(
                    responses[q.id]?.status
                  )}`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Simple On-Screen Calculator */}
      {calcOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-64 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xl">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold text-[#0F172A]">Calculator</span>
            <button type="button" onClick={() => setCalcOpen(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            readOnly
            value={calcInput}
            className="mb-2 h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-right font-mono text-sm"
          />
          <div className="grid grid-cols-4 gap-1.5">
            {[
              "7",
              "8",
              "9",
              "/",
              "4",
              "5",
              "6",
              "*",
              "1",
              "2",
              "3",
              "-",
              "C",
              "0",
              "=",
              "+",
            ].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (k === "C") setCalcInput("");
                  else if (k === "=") {
                    try {
                      // Safe arithmetic evaluation
                      const sanitized = calcInput.replace(/[^0-9+\-*/.]/g, "");
                      setCalcInput(String(Function(`return (${sanitized})`)()));
                    } catch {
                      setCalcInput("Err");
                    }
                  } else {
                    setCalcInput((v) => v + k);
                  }
                }}
                className="h-9 rounded-lg border border-[#E2E8F0] text-xs font-semibold hover:bg-[#F8FAFC]"
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
