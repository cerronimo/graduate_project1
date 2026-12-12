import AssignedList from "./assigned-list";
import { getAssignedSubmissions } from "@/lib/evaluator-submissions";

export default async function AssignedPage() {
  const submissions = await getAssignedSubmissions();
  return <AssignedList assignedSubmissions={submissions} />;
}
