import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Free Management Mock Tests — CMAT, MAT, MAH MBA CET, CUET PG, SRCC GBO`,
  description: `Practice full-length computer-based mock tests for CMAT 2027, Feb MAT, MAH MBA CET, CUET PG, and SRCC GBO with instant scorecards and detailed solutions on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/mock-tests",
  },
};

export default function MockTestsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
