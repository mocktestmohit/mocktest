import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/lib/brand";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-[#0F172A]">Privacy Policy</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          {BRAND_NAME} respects your privacy. We collect only the information
          needed to verify your account via OTP, deliver realistic mock tests,
          and—only if you explicitly opt in—provide exam counselling.
        </p>
        <h2 className="mt-6 text-lg font-bold text-[#0F172A]">
          Under-18 Protection
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          For students under 18 years of age, we require parent/guardian consent
          and disable ad pixels, behavioural tracking, and targeted marketing.
        </p>
        <h2 className="mt-6 text-lg font-bold text-[#0F172A]">
          Consent Withdrawal &amp; Data Deletion
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          You may withdraw your counselling consent or request complete deletion
          of your account data at any time from your Student Dashboard.
        </p>
      </main>
      <Footer />
    </>
  );
}
