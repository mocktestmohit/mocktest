import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `MBA & Management Exam Dates 2027 — CMAT, MAT, MAH CET, CUET PG, SRCC GBO`,
  description: `Check upcoming registration deadlines, admit card release dates, exam dates, and result schedules for CMAT 2027, Feb MAT, MAH MBA CET, CUET PG, and SRCC GBO on ${BRAND_NAME}.`,
  alternates: {
    canonical: "/exam-dates",
  },
};

export default function ExamDatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
