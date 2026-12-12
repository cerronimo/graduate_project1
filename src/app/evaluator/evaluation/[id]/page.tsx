import { notFound } from "next/navigation";
import { getAssignedSubmissions } from "@/lib/evaluator-submissions";
import EvaluationClient from "./evaluation-client";

export default async function EvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const submission = (await getAssignedSubmissions()).find((item) => item.id === id);
  if (!submission) notFound();
  return <EvaluationClient submission={submission} />;
}
