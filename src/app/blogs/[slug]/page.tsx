import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BLOG_POSTS, getBlogPostBySlug } from "@/lib/blogs-data";
import { BRAND_NAME } from "@/lib/brand";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://testpicker.online";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: `Article Not Found — ${BRAND_NAME}` };
  }

  return {
    title: post.seoTitle,
    description: post.metaDescription,
    authors: [{ name: post.author }],
    alternates: {
      canonical: `/blogs/${post.slug}`,
    },
    openGraph: {
      title: post.seoTitle,
      description: post.metaDescription,
      url: `${BASE_URL}/blogs/${post.slug}`,
      type: "article",
      publishedTime: post.publishedAt,
      authors: [post.author],
      siteName: BRAND_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.metaDescription,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const postUrl = `${BASE_URL}/blogs/${post.slug}`;

  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    author: {
      "@type": "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: BASE_URL,
    },
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: BASE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blogs",
        item: `${BASE_URL}/blogs`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: postUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />
      <main className="flex-1 bg-[#F8FAFC] px-4 py-10 sm:px-6 sm:py-12">
        <article className="mx-auto max-w-3xl">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F46E5] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Blogs
          </Link>

          <header className="mt-5">
            <span className="inline-block rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
              {post.category}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              {post.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4" />
                {post.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <time dateTime={post.publishedAt}>{post.publishedLabel}</time>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {post.readTime}
              </span>
            </div>
          </header>

          <div className="mt-8 space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-[#1E293B] shadow-xs sm:p-8">
            <p className="leading-relaxed">
              Preparing for more than one MBA entrance exam? CMAT, Feb MAT and
              CUET PG all fall between February and March 2027. This guide
              compares them and shows how to use mock tests in the time left.
            </p>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <strong>Deadline alert:</strong> CUET PG applications without a
              late fee close on 11 January 2027.
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#0F172A]">
                CMAT vs MAT vs CUET PG at a glance
              </h2>
              <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
                <table className="min-w-full border-collapse text-left text-sm">
                  <thead className="bg-[#F8FAFC] text-[#0F172A]">
                    <tr>
                      <th className="whitespace-nowrap border-b border-[#E2E8F0] px-4 py-3 font-semibold">
                        Detail
                      </th>
                      <th className="whitespace-nowrap border-b border-[#E2E8F0] px-4 py-3 font-semibold">
                        CMAT
                      </th>
                      <th className="whitespace-nowrap border-b border-[#E2E8F0] px-4 py-3 font-semibold">
                        Feb MAT
                      </th>
                      <th className="whitespace-nowrap border-b border-[#E2E8F0] px-4 py-3 font-semibold">
                        CUET PG (MBA)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    <tr>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F172A]">
                        Exam date
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        11 February
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        7 March (paper), 14 March (computer)
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        From 2 March
                      </td>
                    </tr>
                    <tr>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F172A]">
                        Questions
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">100</td>
                      <td className="whitespace-nowrap px-4 py-3">150</td>
                      <td className="whitespace-nowrap px-4 py-3">75</td>
                    </tr>
                    <tr>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F172A]">
                        Time
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        180 minutes
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        120 minutes
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        90 minutes
                      </td>
                    </tr>
                    <tr>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F172A]">
                        Marking
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">+4 / -1</td>
                      <td className="whitespace-nowrap px-4 py-3">+1 / -0.25</td>
                      <td className="whitespace-nowrap px-4 py-3">+4 / -1</td>
                    </tr>
                    <tr>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F172A]">
                        Average time per question
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        108 seconds
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        48 seconds
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        72 seconds
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-[#475569]">
                Always confirm dates and patterns on the official exam websites.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-[#0F172A]">
                CMAT 2027 mock test
              </h2>
              <p className="leading-relaxed">
                CMAT has five sections of 20 questions: Quantitative Techniques
                and Data Interpretation, Logical Reasoning, Language
                Comprehension, General Awareness, and Innovation and
                Entrepreneurship. With CMAT first in line, start full-length
                mocks now.
              </p>
              <div>
                <Link
                  href="/exams/cmat"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#4F46E5] hover:underline"
                >
                  Take the free CMAT mock test
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-[#0F172A]">
                Feb MAT 2027 mock test
              </h2>
              <p className="leading-relaxed">
                MAT has five sections of 30 questions and no sectional time
                limit. Speed matters: you have 48 seconds per question on
                average. Skip slow questions early and return if time allows.
              </p>
              <div>
                <Link
                  href="/exams/mat"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#4F46E5] hover:underline"
                >
                  Take the free MAT mock test
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-[#0F172A]">
                CUET PG MBA 2027 mock test
              </h2>
              <p className="leading-relaxed">
                Management applicants usually choose paper code COQP12. Check
                the code each university requires before you apply. The paper
                has 300 marks, and each wrong answer costs 1 mark.
              </p>
              <div>
                <Link
                  href="/exams/cuet-pg"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#4F46E5] hover:underline"
                >
                  Take the free CUET PG mock test
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-[#0F172A]">
                How to analyse a mock test
              </h2>
              <ol className="list-decimal space-y-1.5 pl-5 leading-relaxed">
                <li>Check accuracy by section, not only your total score.</li>
                <li>Mark questions that took too long.</li>
                <li>
                  Sort mistakes into concept gaps, careless errors and guesses.
                </li>
                <li>Revise weak topics before your next mock.</li>
              </ol>
            </section>

            <section className="space-y-2">
              <h2 className="text-xl font-bold text-[#0F172A]">
                Practice plan
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
                <li>
                  Now to 11 February: focus on CMAT. Analyse every mock before
                  taking the next.
                </li>
                <li>
                  12 February to 2 March: shift to CUET PG timing and accuracy.
                </li>
                <li>
                  Until your MAT date: build speed with timed section practice
                  and full mocks.
                </li>
              </ul>
            </section>

            <section className="space-y-4 border-t border-[#E2E8F0] pt-6">
              <h2 className="text-xl font-bold text-[#0F172A]">FAQs</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-[#0F172A]">
                    Can one preparation plan cover all three exams?
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    Quantitative, reasoning and language practice helps across
                    exams. Practise each exam&apos;s pattern and timing
                    separately.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-[#0F172A]">
                    Which exam is first?
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    CMAT, on 11 February 2027.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-[#0F172A]">
                    Is there negative marking?
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                    Yes, in all three. See the table above.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
