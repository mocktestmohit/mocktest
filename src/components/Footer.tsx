import Link from "next/link";
import { Phone } from "lucide-react";
import { BRAND_NAME, DISCLAIMER_TEXT } from "@/lib/brand";
import { FloatingWhatsApp } from "./WhatsAppWidget";

export function Footer({ defaultExam }: { defaultExam?: string }) {
  return (
    <>
      <FloatingWhatsApp defaultExam={defaultExam} />
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-base font-bold text-[#0F172A]">{BRAND_NAME}</p>
              <p className="mt-1 text-sm text-[#475569]">
                Mock test preparation for Management, Undergraduate, and Medical entrance exams.
              </p>
              <a
                href="tel:+919560020771"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] hover:underline"
              >
                <Phone className="h-4 w-4" />
                9560020771
              </a>
            </div>
            <div className="flex flex-wrap gap-5 text-sm font-medium text-[#475569]">
              <Link href="/" className="hover:text-[#0F172A]">Home</Link>
              <Link href="/mock-tests" className="hover:text-[#0F172A]">Mock Tests</Link>
              <Link href="/exam-dates" className="hover:text-[#0F172A]">Exam Dates</Link>
              <Link href="/blogs" className="hover:text-[#0F172A]">Blogs</Link>
              <Link href="/contact" className="hover:text-[#0F172A]">Contact Us</Link>
              <Link href="/privacy" className="hover:text-[#0F172A]">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-[#0F172A]">Terms</Link>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-[#475569]">
            <strong className="font-semibold text-[#0F172A]">Disclaimer:</strong>{" "}
            {DISCLAIMER_TEXT}
          </div>

          <p className="mt-6 text-xs text-[#64748B]">
            © 2026 {BRAND_NAME}. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
