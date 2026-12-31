import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `CMAT Score & Percentile Calculator 2027`,
  description: `Calculate your expected CMAT 2027 raw score and percentile instantly using our free CMAT score calculator on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/calculators/cmat-score-calculator",
  },
};

export default function CmatCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
