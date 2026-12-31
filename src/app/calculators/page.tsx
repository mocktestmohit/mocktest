import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BRAND_NAME } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Score & Percentile Calculators — CMAT, XAT, CUET PG`,
  description: `Use free score and percentile calculators for CMAT, XAT, and CUET PG to estimate your exam performance on ${BRAND_NAME}.`,
  alternates: {
    canonical: '/calculators',
  },
};

const CALCULATORS = [
  {
    title: 'CMAT Score Calculator',
    href: '/calculators/cmat-score-calculator',
    desc: 'Calculate your CMAT raw score (+4 / -1) out of 400 and check your estimated percentile.',
    badge: '100 Qs • 400 Marks',
  },
  {
    title: 'XAT Score Calculator',
    href: '/calculators/xat-score-calculator',
    desc: 'Calculate your XAT score (+1 / -0.25, plus -0.10 unattempted penalty after 8) and estimated percentile.',
    badge: '95 Qs • +1 / -0.25',
  },
  {
    title: 'CUET PG Score Calculator',
    href: '/calculators/cuet-pg-score-calculator',
    desc: 'Calculate your CUET PG (COQP12 / MBA) score (+4 / -1) out of 300 and estimated percentile.',
    badge: '75 Qs • 300 Marks',
  },
];

export default function CalculatorsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-[1100px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
            <Calculator className="h-3.5 w-3.5" /> Free Score &amp; Percentile Calculators
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-[#0B1020] sm:text-4xl">
            Exam Score Calculators
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Estimate your raw score and expected percentile using official marking schemes.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CALCULATORS.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="flex flex-col justify-between rounded-2xl border border-[#E8EAF2] bg-white p-6 shadow-[0_6px_0_#E8EAF2] transition hover:-translate-y-1 hover:border-[#4F46E5]/40"
              >
                <div>
                  <span className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 text-xs font-bold text-[#4F46E5]">
                    {c.badge}
                  </span>
                  <h2 className="mt-4 font-heading text-xl font-bold text-[#0B1020]">{c.title}</h2>
                  <p className="mt-2 text-sm text-[#64748B]">{c.desc}</p>
                </div>
                <div className="mt-6 inline-flex items-center text-sm font-bold text-[#4F46E5]">
                  Open Calculator <ArrowRight className="ml-1.5 h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
