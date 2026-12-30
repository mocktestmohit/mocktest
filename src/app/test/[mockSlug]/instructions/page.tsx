"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function InstructionsPage() {
  const params = useParams<{ mockSlug: string }>();
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  const mockSlug = params?.mockSlug || "cat-free-mock-1";

  function handleStart() {
    if (!agreed) return;
    router.push(`/test/${mockSlug}`);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Exam Instructions &amp; Integrity Rules
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Please read all instructions carefully before starting your mock
            test.
          </p>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4" />
              Before You Begin
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs text-amber-900">
              <li>• Turn on Do Not Disturb (DND) on your phone or laptop.</li>
              <li>• Close all other apps, tabs, and notifications.</li>
              <li>• Keep your device charged and connected to stable internet.</li>
            </ul>
          </div>

          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-red-900">
              <ShieldAlert className="h-4 w-4" />
              Strict Anti-Cheating Rule (Zero Tolerance)
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs text-red-900">
              <li>
                • The exam will request fullscreen mode where supported.
              </li>
              <li>
                • Switching tabs, minimising, switching apps, or exiting
                fullscreen will <strong>immediately CANCEL</strong> your attempt
                on the first violation. No score or rank will be given.
              </li>
              <li>
                • Copy, paste, right-click, and text selection are disabled.
              </li>
              <li>• Only one active device/tab session is permitted.</li>
            </ul>
          </div>

          <label className="mt-6 flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#0F172A]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5]"
            />
            <span>
              I have read the rules and understand that any tab switch,
              minimise, or fullscreen exit will immediately cancel my test.
            </span>
          </label>

          <button
            type="button"
            disabled={!agreed}
            onClick={handleStart}
            className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            Start Mock Test
            <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}
