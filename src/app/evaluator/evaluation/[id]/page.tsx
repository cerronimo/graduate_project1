import { notFound } from "next/navigation";
import { getAssignedSubmissions } from "@/lib/evaluator-submissions";
import { assignedSubmissions } from "@/lib/mock/evaluator";
import EvaluationClient from "./evaluation-client";

export default async function EvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const assigned = await getAssignedSubmissions();
  const submission = assigned.find((item) => item.id === id) ?? assignedSubmissions.find((item) => item.id === id);
  if (!submission) notFound();
  return <EvaluationClient submission={submission} />;
}
