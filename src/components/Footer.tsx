import Link from "next/link";
import { Phone } from "lucide-react";
import { BRAND_NAME, DISCLAIMER_TEXT } from "@/lib/brand";
import { FloatingWhatsApp } from "./WhatsAppWidget";

export function Footer({ defaultExam }: { defaultExam?: string }) {
  return (
    <>
      <FloatingWhatsApp defaultExam={defaultExam} />
      <footer className="border-t border-[#E8EAF2] bg-[#F5F7FF]">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {/* Brand & Contact */}
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-sm font-bold text-white">
                  {BRAND_NAME.charAt(0)}
                </span>
                <p className="font-heading text-lg font-bold text-[#0B1020]">
                  {BRAND_NAME}
                </p>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Mock test preparation for Management, Undergraduate, and Medical
                entrance exams.
              </p>
              <a
                href="tel:+919560020771"
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E8EAF2] bg-white px-3.5 py-2 text-sm font-semibold text-[#4F46E5] shadow-sm hover:border-[#4F46E5]"
              >
                <Phone className="h-4 w-4" strokeWidth={1.75} />
                9560020771
              </a>
            </div>

            {/* Platform Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1020]">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-sm font-bold text-[#0B1020]">
                <li>
                  <Link href="/" className="hover:text-[#4F46E5]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/mock-tests" className="hover:text-[#4F46E5]">
                    Mock Tests
                  </Link>
                </li>
                <li>
                  <Link href="/exam-dates" className="hover:text-[#4F46E5]">
                    Exam Dates
                  </Link>
                </li>
                <li>
                  <Link href="/calculators" className="hover:text-[#4F46E5]">
                    Calculators
                  </Link>
                </li>
                <li>
                  <Link href="/blogs" className="hover:text-[#4F46E5]">
                    Blogs
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#4F46E5]">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1020]">
                Legal &amp; Support
              </h3>
              <ul className="mt-3 space-y-2 text-sm font-bold text-[#0B1020]">
                <li>
                  <Link href="/privacy" className="hover:text-[#4F46E5]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#4F46E5]">
                    Terms and Conditions
                  </Link>
                </li>
                <li>
                  <Link href="/disclaimer" className="hover:text-[#4F46E5]">
                    Disclaimer
                  </Link>
                </li>
                <li>
                  <Link href="/cookie-policy" className="hover:text-[#4F46E5]">
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#4F46E5]">
                    About Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-[#E8EAF2] bg-white p-4 text-xs leading-relaxed text-[#475569]">
            <strong className="font-semibold text-[#0B1020]">Disclaimer:</strong>{" "}
            {DISCLAIMER_TEXT}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[#E8EAF2] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
            <p>© 2026 {BRAND_NAME}. All rights reserved.</p>
            <p>Built for Indian entrance exam aspirants.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
