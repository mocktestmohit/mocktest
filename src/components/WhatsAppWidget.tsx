"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { EXAMS } from "@/lib/exams-data";

const WHATSAPP_NUMBER = "919560020771";

export function WhatsAppModal({
  open,
  onClose,
  defaultExam = "cat",
}: {
  open: boolean;
  onClose: () => void;
  defaultExam?: string;
}) {
  const [name, setName] = useState("");
  const [exam, setExam] = useState(defaultExam);

  if (!open) return null;

  function handleOpenWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    const examObj = EXAMS.find((ex) => ex.slug === exam);
    const examName = examObj ? examObj.name : exam.toUpperCase();
    const trimmedName = name.trim();
    const text = trimmedName
      ? `Hi, I am ${trimmedName}. Please share the mock test link for ${examName}.`
      : `Hi, please share the mock test link for ${examName}.`;

    // Track click (non-blocking)
    fetch("/api/whatsapp/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exam }),
    }).catch(() => {});

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0F172A]">
            <MessageCircle className="h-5 w-5 text-emerald-600" />
            WhatsApp Mock Test Enquiry
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleOpenWhatsApp} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">
              Your Name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav"
              className="mt-1 h-11 w-full rounded-xl border border-[#E2E8F0] px-3 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A]">
              Which mock test do you want?
            </label>
            <select
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
            >
              {EXAMS.map((ex) => (
                <option key={ex.slug} value={ex.slug}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Continue to WhatsApp
          </button>
        </form>
      </div>
    </div>
  );
}

export function FloatingWhatsApp({ defaultExam }: { defaultExam?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-105 hover:bg-emerald-700"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
      <WhatsAppModal
        open={open}
        onClose={() => setOpen(false)}
        defaultExam={defaultExam}
      />
    </>
  );
}
