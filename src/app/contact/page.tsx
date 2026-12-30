import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/lib/brand";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-[#0F172A]">Contact Us</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#475569]">
          Have questions about {BRAND_NAME} mock tests, exam patterns, or your
          account? Reach out to our support team at{" "}
          <span className="font-semibold text-[#0F172A]">
            support@preppulse.example
          </span>
          .
        </p>
      </main>
      <Footer />
    </>
  );
}
