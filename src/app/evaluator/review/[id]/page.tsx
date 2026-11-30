import { notFound } from "next/navigation";
import { assignedSubmissions } from "@/lib/mock/evaluator";
import { reviewDetails } from "@/lib/mock/evaluator-review";
import ReviewClient from "./review-client";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const submission = assignedSubmissions.find((item) => item.id === id);
  const details = reviewDetails[id];
  if (!submission || !details) notFound();
  return <ReviewClient submission={submission} details={details} />;
}
