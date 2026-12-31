import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BRAND_NAME } from '@/lib/brand';

export default function CookiePolicyPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8F9FC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#E8EAF2] bg-white p-8 shadow-sm">
          <h1 className="font-heading text-3xl font-extrabold text-[#0B1020]">Cookie Policy</h1>
          <p className="mt-2 text-xs text-[#64748B]">Last updated: December 2026</p>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#475569]">
            <p>
              <strong>{BRAND_NAME}</strong> uses essential cookies to keep your mock test session
              active, remember your details so you do not have to re-enter them repeatedly, and
              improve platform performance.
            </p>
            <h2 className="pt-2 font-heading text-lg font-bold text-[#0B1020]">Types of Cookies We Use</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Essential Session Cookies:</strong> Required for the exam engine and lead
                verification state.
              </li>
              <li>
                <strong>Preference Cookies:</strong> Remember your selected exam filters and UI
                preferences.
              </li>
            </ul>
            <p>
              You can clear or disable cookies in your browser settings at any time; however, some
              features of the mock test engine may require cookies to function properly.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
