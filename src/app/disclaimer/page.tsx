import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BRAND_NAME, DISCLAIMER_TEXT } from '@/lib/brand';

export default function DisclaimerPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#E8EAF2] bg-white p-8 shadow-sm">
          <h1 className="font-heading text-3xl font-extrabold text-[#0B1020]">Disclaimer</h1>
          <p className="mt-2 text-xs text-[#64748B]">Last updated: December 2026</p>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#475569]">
            <p>{DISCLAIMER_TEXT}</p>
            <p>
              All mock tests, score calculators, percentile estimates, and exam date schedules on{' '}
              <strong>{BRAND_NAME}</strong> are provided for educational and practice purposes only.
              While we strive to keep information accurate and up to date, students should always
              verify official notifications on the respective conducting body&apos;s website.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
