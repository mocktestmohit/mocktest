import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://preppulse.example";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/mock-tests", "/exams/", "/exam-dates", "/blogs", "/contact", "/privacy", "/terms"],
        disallow: ["/admin", "/api/", "/dashboard", "/test/", "/results/", "/lead"],
      },
      {
        userAgent: ["GPTBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"],
        allow: ["/", "/mock-tests", "/exams/", "/exam-dates", "/blogs", "/llms.txt"],
        disallow: ["/admin", "/api/", "/dashboard", "/test/", "/results/", "/lead"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
