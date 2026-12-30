import Link from "next/link";
import { BRAND_NAME, DISCLAIMER_TEXT } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-base font-bold text-[#0F172A]">{BRAND_NAME}</p>
            <p className="mt-1 text-sm text-[#475569]">
              Realistic computer-based mock tests for Indian entrance exams.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm font-medium text-[#475569]">
            <Link href="/privacy" className="hover:text-[#0F172A]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#0F172A]">
              Terms of Use
            </Link>
            <Link href="/contact" className="hover:text-[#0F172A]">
              Contact
            </Link>
            <Link href="/admin" className="hover:text-[#0F172A]">
              Admin
            </Link>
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
  );
}
