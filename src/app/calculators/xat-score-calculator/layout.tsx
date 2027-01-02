import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "XAT Score Calculator 2027: Check Your XAT Marks | TestPicker",
  description:
    "Free XAT 2027 score calculator with the new 12-question skip rule. Enter your answers and check your raw score instantly.",
  alternates: {
    canonical: "/calculators/xat-score-calculator",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "XAT Score Calculator 2027: Check Your XAT Marks | TestPicker",
    description:
      "Free XAT 2027 score calculator with the new 12-question skip rule. Enter your answers and check your raw score instantly.",
    url: "/calculators/xat-score-calculator",
    type: "website",
  },
};

export default function XatCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
