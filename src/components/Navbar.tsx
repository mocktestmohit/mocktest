import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#0F172A]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-sm font-bold text-white">
            {BRAND_NAME.charAt(0)}
          </span>
          <span>{BRAND_NAME}</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/#categories"
            className="hidden min-h-[44px] items-center px-3 text-sm font-medium text-[#475569] hover:text-[#0F172A] sm:inline-flex"
          >
            Exams
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
          >
            Dashboard
          </Link>
          <Link
            href="/lead?exam=cat"
            className="btn-primary text-sm"
          >
            Free Mock Test
          </Link>
        </nav>
      </div>
    </header>
  );
}
