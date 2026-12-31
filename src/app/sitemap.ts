import type { MetadataRoute } from "next";
import { EXAMS } from "@/lib/exams-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://preppulse.example";
  const staticRoutes = ["", "/mock-tests", "/exam-dates", "/blogs", "/contact", "/privacy", "/terms"].map(
    (route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
    })
  );
  const examRoutes = EXAMS.map((ex) => ({
    url: `${base}/exams/${ex.slug}`,
    lastModified: new Date(),
  }));
  return [...staticRoutes, ...examRoutes];
}
