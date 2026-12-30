import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME, DISCLAIMER_TEXT } from "@/lib/brand";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-[#0F172A]">Terms of Use</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          By using {BRAND_NAME}, you agree to abide by our exam integrity
          rules. Switching tabs, minimising the browser, or exiting fullscreen
          during a proctored mock test will cancel your attempt.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          {DISCLAIMER_TEXT}
        </p>
      </main>
      <Footer />
    </>
  );
}
