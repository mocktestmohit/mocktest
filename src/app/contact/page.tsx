"use client";

import { useState } from "react";
import { Phone, MessageCircle, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppModal } from "@/components/WhatsAppWidget";
import { EXAMS } from "@/lib/exams-data";

export default function ContactPage() {
  const [waOpen, setWaOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [exam, setExam] = useState("cat");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-4xl grid gap-8 lg:grid-cols-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Contact Us
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              Have questions about mock tests, exam dates, or counselling? Reach
              out directly.
            </p>

            <div className="mt-6 space-y-4">
              <a
                href="tel:+919560020771"
                className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm hover:border-[#4F46E5]"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Call Us</p>
                  <p className="text-base font-bold text-[#0F172A]">9560020771</p>
                </div>
              </a>

              <button
                type="button"
                onClick={() => setWaOpen(true)}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-sm hover:border-emerald-600"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-[#475569]">Instant Support</p>
                  <p className="text-base font-bold text-[#0F172A]">
                    Chat on WhatsApp
                  </p>
                </div>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h2 className="mt-3 text-lg font-bold text-[#0F172A]">
                  Enquiry Received
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Thank you, {name || "student"}. Our team will reach out shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Send an Enquiry
                </h2>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Mobile Number"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] px-3.5 text-sm"
                  />
                  <select
                    value={exam}
                    onChange={(e) => setExam(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm"
                  >
                    {EXAMS.map((ex) => (
                      <option key={ex.slug} value={ex.slug}>
                        {ex.name}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your message..."
                  className="w-full rounded-xl border border-[#E2E8F0] p-3 text-sm"
                />
                <label className="flex items-start gap-2 text-xs text-[#475569]">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1]"
                  />
                  <span>
                    I agree to receive a response via call, WhatsApp, or email.
                  </span>
                </label>
                <button type="submit" className="btn-primary w-full">
                  Submit Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <WhatsAppModal open={waOpen} onClose={() => setWaOpen(false)} />
      <Footer />
    </>
  );
}
