import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BRAND_NAME } from '@/lib/brand';

export const metadata: Metadata = {
  title: `About ${BRAND_NAME}`,
  description: `Learn about ${BRAND_NAME}, our free computer-based management mock tests, and our mission to help MBA aspirants.`,
  alternates: {
    canonical: '/about',
  },
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#E8EAF2] bg-white p-8 shadow-sm">
          <h1 className="font-heading text-3xl font-extrabold text-[#0B1020]">
            About {BRAND_NAME}
          </h1>
          <p className="mt-2 text-xs text-[#64748B]">Realistic Management Mock Tests &amp; Tools</p>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#475569]">
            <p>
              <strong>{BRAND_NAME}</strong> is built to help Indian MBA and PGDM aspirants prepare
              with realistic, computer-based mock tests modeled on official exam patterns for{' '}
              <strong>MAT, CMAT, CUET PG, SRCC GBO, and MAH MBA CET</strong>.
            </p>
            <p>
              Alongside full-length mock tests with detailed step-by-step solutions, we provide
              verified 2027 exam schedules and instant score &amp; percentile calculators so
              students can benchmark their preparation accurately.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
