import {
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const SWATCHES = [
  { name: "Page Background", hex: "#FFFFFF", border: true },
  { name: "Alternate Section", hex: "#F8F9FC", border: true },
  { name: "Headings", hex: "#0B1020" },
  { name: "Body Text", hex: "#475569" },
  { name: "Borders", hex: "#E8EAF2", border: true },
  { name: "Primary Indigo", hex: "#4F46E5" },
  { name: "Primary Hover", hex: "#4338CA" },
  { name: "Primary Tint", hex: "#EEF2FF", border: true },
  { name: "Gradient End", hex: "#7C3AED" },
  { name: "Success", hex: "#15803D" },
  { name: "Warning", hex: "#B45309" },
  { name: "Error", hex: "#B91C1C" },
];

export default function DesignSystemPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-white px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[1200px] space-y-14">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
              Design System v2
            </span>
            <h1 className="mt-3 text-[30px] font-extrabold tracking-tight text-[#0B1020] sm:text-[40px]">
              UI &amp; Visual Design System
            </h1>
            <p className="mt-2 max-w-2xl text-base text-[#475569]">
              Plus Jakarta Sans headings, Inter body, 8px spacing grid, 1200px
              max-width, and 90%+ pure white/neutral surface.
            </p>
          </div>

          {/* Colours */}
          <section className="space-y-4">
            <h2 className="text-[24px] font-bold text-[#0B1020] sm:text-[32px]">
              1. Colours
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {SWATCHES.map((s) => (
                <div
                  key={s.name}
                  className="rounded-2xl border border-[#E8EAF2] bg-white p-3"
                >
                  <div
                    className={`h-14 w-full rounded-xl ${
                      s.border ? "border border-[#E8EAF2]" : ""
                    }`}
                    style={{ backgroundColor: s.hex }}
                  />
                  <p className="mt-2 text-xs font-semibold text-[#0B1020]">
                    {s.name}
                  </p>
                  <p className="font-mono text-[11px] text-[#475569]">{s.hex}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Typography */}
          <section className="space-y-4 rounded-2xl border border-[#E8EAF2] bg-[#F8F9FC] p-6 sm:p-8">
            <h2 className="text-[24px] font-bold text-[#0B1020] sm:text-[32px]">
              2. Typography
            </h2>
            <div className="space-y-3">
              <p className="font-heading text-[36px] font-extrabold text-[#0B1020] sm:text-[56px]">
                Hero Headline (56px / 36px)
              </p>
              <h1 className="text-[30px] font-bold text-[#0B1020] sm:text-[40px]">
                H1 Heading (40px / 30px)
              </h1>
              <h2 className="text-[24px] font-bold text-[#0B1020] sm:text-[32px]">
                H2 Heading (32px / 24px)
              </h2>
              <h3 className="text-[22px] font-semibold text-[#0B1020]">
                H3 Heading (22px)
              </h3>
              <p className="text-base text-[#475569]">
                Body text (16px, line-height 1.6) — clean, readable Inter font.
              </p>
              <p className="tabular-nums font-mono text-lg font-bold text-[#0B1020]">
                Tabular Timer: 01:45:09 · Score: 148 / 200
              </p>
            </div>
          </section>

          {/* Buttons */}
          <section className="space-y-4">
            <h2 className="text-[24px] font-bold text-[#0B1020] sm:text-[32px]">
              3. Buttons (12px radius)
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" className="btn-primary">
                Primary (48px)
              </button>
              <button type="button" className="btn-secondary">
                Secondary (48px)
              </button>
              <button
                type="button"
                className="inline-flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold text-[#475569] hover:bg-[#F8F9FC]"
              >
                Ghost Button
              </button>
              <button
                type="button"
                className="inline-flex min-h-[48px] items-center rounded-xl bg-[#B91C1C] px-5 text-sm font-semibold text-white hover:bg-red-800"
              >
                Danger Button
              </button>
              <button
                type="button"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#15803D] px-5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                WhatsApp
              </button>
              <button
                type="button"
                disabled
                className="btn-primary cursor-not-allowed opacity-50"
              >
                Disabled
              </button>
              <button type="button" className="btn-primary">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" strokeWidth={1.75} />
                Loading
              </button>
            </div>
          </section>

          {/* Icons & Cards */}
          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E8EAF2] bg-white p-6 shadow-sm">
              <h2 className="text-[22px] font-bold text-[#0B1020]">
                4. Icons (Lucide, 1.75px stroke)
              </h2>
              <div className="mt-4 flex items-center gap-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <BookOpen className="h-6 w-6" strokeWidth={1.75} />
                </div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <Calendar className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8EAF2] bg-white p-6 shadow-sm">
              <h2 className="text-[22px] font-bold text-[#0B1020]">
                5. Inputs (48px height)
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1020]">
                    Valid Input
                  </label>
                  <input
                    type="text"
                    defaultValue="Aarav Sharma"
                    className="mt-1 h-12 w-full rounded-xl border border-[#E8EAF2] px-3.5 text-sm text-[#0B1020] focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B91C1C]">
                    Error State
                  </label>
                  <input
                    type="text"
                    defaultValue="invalid@"
                    className="mt-1 h-12 w-full rounded-xl border border-[#B91C1C] px-3.5 text-sm text-[#0B1020] focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-[#B91C1C]">
                    Please enter a valid email address.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* States */}
          <section className="space-y-4">
            <h2 className="text-[24px] font-bold text-[#0B1020] sm:text-[32px]">
              6. System States
            </h2>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#E8EAF2] bg-white p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#E8EAF2]" />
                <div className="mt-2 h-3 w-full animate-pulse rounded bg-[#F8F9FC]" />
                <p className="mt-3 text-xs font-semibold text-[#475569]">Skeleton</p>
              </div>
              <div className="rounded-2xl border border-[#E8EAF2] bg-[#F8F9FC] p-4 text-center">
                <Sparkles className="mx-auto h-5 w-5 text-[#4F46E5]" strokeWidth={1.75} />
                <p className="mt-2 text-xs font-semibold text-[#0B1020]">Empty State</p>
              </div>
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                <AlertCircle className="h-5 w-5 text-[#B91C1C]" strokeWidth={1.75} />
                <p className="mt-2 text-xs font-semibold text-[#B91C1C]">Error State</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <CheckCircle2 className="h-5 w-5 text-[#15803D]" strokeWidth={1.75} />
                <p className="mt-2 text-xs font-semibold text-[#15803D]">Success State</p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
