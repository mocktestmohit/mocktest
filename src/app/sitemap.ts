import type { MetadataRoute } from "next";
import { EXAMS } from "@/lib/exams-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://preppulse.example";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/mock-tests`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/exam-dates`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/blogs`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const examRoutes: MetadataRoute.Sitemap = EXAMS.map((ex) => ({
    url: `${base}/exams/${ex.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [...staticRoutes, ...examRoutes];
}
