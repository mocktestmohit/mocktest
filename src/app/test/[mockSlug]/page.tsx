import { ExamScreenClient } from "@/components/ExamScreenClient";

export default async function ExamScreenPage({
  params,
}: {
  params: Promise<{ mockSlug: string }>;
}) {
  const { mockSlug } = await params;
  return <ExamScreenClient mockSlug={mockSlug} />;
}
