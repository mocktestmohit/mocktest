import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `XAT Score & Percentile Calculator 2027`,
  description: `Calculate your expected XAT 2027 raw score and percentile including unattempted question penalties on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/calculators/xat-score-calculator",
  },
};

export default function XatCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
