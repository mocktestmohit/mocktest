import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: {
    absolute: `MBA Entrance Exam Mock Test Free 2027 | ${BRAND_NAME}`,
  },
  description:
    "Free MBA entrance exam mock tests for MAH MBA CET, CMAT, MAT, CUET PG and SRCC GBO 2027. Real exam timer and instant scorecard.",
  alternates: {
    canonical: "/mock-tests",
  },
  openGraph: {
    title: `MBA Entrance Exam Mock Test Free 2027 | ${BRAND_NAME}`,
    description:
      "Free MBA entrance exam mock tests for MAH MBA CET, CMAT, MAT, CUET PG and SRCC GBO 2027. Real exam timer and instant scorecard.",
    url: "/mock-tests",
  },
};

export default function MockTestsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
