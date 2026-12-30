"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { EXAMS } from "@/lib/exams-data";

export function LeadFormClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialExam = searchParams.get("exam") || "cat";
  const mockParam = searchParams.get("mock") || `${initialExam}-free-mock-1`;

  const [mode, setMode] = useState<"new" | "returning">("new");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [mobileVerified, setMobileVerified] = useState(false);

  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [targetExam, setTargetExam] = useState(initialExam);
  const [dob, setDob] = useState("");
  const [parentConsent, setParentConsent] = useState(false);
  const [counsellingConsent, setCounsellingConsent] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isMinor = useMemo(() => {
    if (!dob) return false;
    const birthDate = new Date(dob);
    if (Number.isNaN(birthDate.getTime())) return false;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age < 18;
  }, [dob]);

  async function handleSendOtp() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send OTP.");
      } else {
        setOtpSent(true);
        if (data.devOtp) setDevOtpHint(data.devOtp);
      }
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
      } else {
        setMobileVerified(true);
        if (mode === "returning") {
          router.push(`/test/${mockParam}/instructions`);
        }
      }
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitNewLead(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!mobileVerified) {
      setError("Please verify your mobile number with OTP first.");
      return;
    }
    if (isMinor && !parentConsent) {
      setError("Parent/guardian consent is required for students under 18.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          mobile,
          email,
          city,
          state: stateName,
          targetExam,
          dob,
          parentConsent,
          counsellingConsent,
          utmSource: searchParams.get("utm_source"),
          utmMedium: searchParams.get("utm_medium"),
          utmCampaign: searchParams.get("utm_campaign"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save your details.");
      } else {
        router.push(`/test/${mockParam}/instructions`);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("new");
            setError(null);
          }}
          className={`min-h-[44px] flex-1 rounded-lg text-sm font-semibold transition ${
            mode === "new"
              ? "bg-white text-[#0F172A] shadow-sm"
              : "text-[#475569]"
          }`}
        >
          New Student
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("returning");
            setError(null);
          }}
          className={`min-h-[44px] flex-1 rounded-lg text-sm font-semibold transition ${
            mode === "returning"
              ? "bg-white text-[#0F172A] shadow-sm"
              : "text-[#475569]"
          }`}
        >
          Returning Student (OTP)
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Mobile + OTP block */}
      <div className="mt-6 space-y-3">
        <label className="block text-sm font-semibold text-[#0F172A]">
          Mobile Number (10 digits)
        </label>
        <div className="flex gap-2">
          <input
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            disabled={mobileVerified}
            placeholder="9876543210"
            className="h-11 flex-1 rounded-xl border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none disabled:bg-[#F8FAFC]"
          />
          {!mobileVerified && (
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={loading}
              className="btn-secondary shrink-0 text-sm"
            >
              {otpSent ? "Resend OTP" : "Send OTP"}
            </button>
          )}
        </div>

        {otpSent && !mobileVerified && (
          <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            {devOtpHint && (
              <p className="text-xs font-medium text-[#4F46E5]">
                Dev Mode OTP: <span className="font-mono font-bold">{devOtpHint}</span>
              </p>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="h-11 flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={loading}
                className="btn-primary shrink-0 text-sm"
              >
                Verify OTP
              </button>
            </div>
          </div>
        )}

        {mobileVerified && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Mobile number verified
          </p>
        )}
      </div>

      {mode === "new" && (
        <form onSubmit={handleSubmitNewLead} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#0F172A]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0F172A]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@example.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A]">
                City
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pune"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#0F172A]">
                State
              </label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Maharashtra"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#0F172A]">
                Target Exam
              </label>
              <select
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              >
                {EXAMS.map((ex) => (
                  <option key={ex.slug} value={ex.slug}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#0F172A]">
                Date of Birth
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          {isMinor && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <ShieldCheck className="h-4 w-4" />
                Parent / Guardian Consent Required (Under 18)
              </p>
              <p className="mt-1 text-xs text-amber-800">
                Ad pixels, behavioural tracking, and targeted marketing are
                automatically disabled for under-18 accounts.
              </p>
              <label className="mt-3 flex items-start gap-2.5 text-xs text-amber-950">
                <input
                  type="checkbox"
                  checked={parentConsent}
                  onChange={(e) => setParentConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[#4F46E5]"
                />
                <span>
                  I confirm that I have my parent/guardian&apos;s permission to
                  take this free mock test.
                </span>
              </label>
            </div>
          )}

          {/* Separate, unticked optional counselling consent */}
          <label className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#475569]">
            <input
              type="checkbox"
              checked={counsellingConsent}
              onChange={(e) => setCounsellingConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5]"
            />
            <span>
              (Optional) I agree to receive exam counselling calls, WhatsApp
              messages, and emails. Not required to take the test.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            <Lock className="mr-2 h-4 w-4" />
            Continue to Exam Instructions
          </button>
        </form>
      )}
    </div>
  );
}
