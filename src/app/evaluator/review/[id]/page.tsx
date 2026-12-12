import { notFound } from "next/navigation";
import { assignedSubmissions } from "@/lib/mock/evaluator";
import { reviewDetails } from "@/lib/mock/evaluator-review";
import { getAssignedSubmissions } from "@/lib/evaluator-submissions";
import ReviewClient from "./review-client";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const assigned = await getAssignedSubmissions();
  const submission = assigned.find((item) => item.id === id) ?? assignedSubmissions.find((item) => item.id === id);
  if (!submission) notFound();
  const details = reviewDetails[id] ?? {
    title: { tr: "Staj Raporu", en: "Internship Report" },
    summary: { tr: "Rapor henüz yüklenmedi.", en: "No report has been uploaded yet." },
    entries: [],
  };
  return <ReviewClient submission={submission} details={details} sample={Boolean(reviewDetails[id])} />;
}
