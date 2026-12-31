import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `CUET PG Score & Percentile Calculator 2027`,
  description: `Calculate your expected CUET PG 2027 score and percentile instantly using our free CUET PG score calculator on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/calculators/cuet-pg-score-calculator",
  },
};

export default function CuetPgCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
