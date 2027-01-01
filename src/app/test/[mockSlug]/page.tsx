import type { Metadata } from "next";
import { ExamScreenClient } from "@/components/ExamScreenClient";

export const metadata: Metadata = {
  title: "Mock Test",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ExamScreenPage({
  params,
}: {
  params: Promise<{ mockSlug: string }>;
}) {
  const { mockSlug } = await params;
  return <ExamScreenClient mockSlug={mockSlug} />;
}
