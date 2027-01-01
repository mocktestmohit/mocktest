import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LeadFormClient } from "@/components/LeadFormClient";

export const metadata: Metadata = {
  title: "Verify & Start Mock Test",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LeadPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-lg text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Start your free mock test
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Verify your mobile number via OTP to save your score and unlock
            detailed analysis.
          </p>
        </div>
        <div className="mt-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
                Loading form...
              </div>
            }
          >
            <LeadFormClient />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
