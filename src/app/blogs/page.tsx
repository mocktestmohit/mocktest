import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `MBA & Management Exam Preparation Blogs`,
  description: `Read preparation strategies, syllabus breakdowns, and exam tips for CMAT, MAT, MAH MBA CET, CUET PG, and SRCC GBO on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/blogs",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function BlogsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            Exam Preparation Blogs
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Verified exam strategies, pattern updates, and preparation guides.
          </p>

          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
            <h2 className="text-lg font-bold text-[#0F172A]">
              No published articles yet
            </h2>
            <p className="mt-2 text-sm text-[#475569]">
              Articles published from the Admin Editor will appear here
              automatically with table of contents, share buttons, and SEO
              structured data.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/mock-tests" className="btn-primary text-sm">
                Take a Free Mock Test
              </Link>
              <Link href="/admin" className="btn-secondary text-sm">
                Open Admin Editor
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
