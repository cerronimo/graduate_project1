import { getAssignedSubmissions } from "@/lib/evaluator-submissions";
import SubmissionPicker from "../submission-picker";

export default async function EvaluationIndexPage() {
  const submissions = await getAssignedSubmissions();
  return <SubmissionPicker kind="evaluation" submissions={submissions} />;
}
