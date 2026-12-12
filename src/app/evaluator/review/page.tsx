import { getAssignedSubmissions } from "@/lib/evaluator-submissions";
import SubmissionPicker from "../submission-picker";

export default async function ReviewIndexPage() {
  const submissions = await getAssignedSubmissions();
  return <SubmissionPicker kind="review" submissions={submissions} />;
}
