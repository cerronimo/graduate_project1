import { notFound } from "next/navigation";
import { assignedSubmissions } from "@/lib/mock/evaluator";
import EvaluationClient from "./evaluation-client";

export default async function EvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const submission = assignedSubmissions.find((item) => item.id === id);
  if (!submission) notFound();
  return <EvaluationClient submission={submission} />;
}
