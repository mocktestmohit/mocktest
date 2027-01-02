import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BLOG_POSTS } from "@/lib/blogs-data";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `MBA & Management Exam Preparation Blogs`,
  description: `Read preparation strategies, syllabus breakdowns, and exam tips for CMAT, MAT, MAH MBA CET, CUET PG, and SRCC GBO on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/blogs",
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

          <div className="mt-8 space-y-4">
            {BLOG_POSTS.map((post) => (
              <Link
                key={post.slug}
                href={`/blogs/${post.slug}`}
                className="block rounded-2xl border border-[#E2E8F0] bg-white p-6 transition hover:border-[#4F46E5]/40 hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                  <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 font-semibold text-[#4F46E5]">
                    {post.category}
                  </span>
                  <span>•</span>
                  <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-[#0F172A]">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-[#475569]">
                  {post.metaDescription}
                </p>
                <p className="mt-3 text-xs font-medium text-[#64748B]">
                  By {post.author}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
