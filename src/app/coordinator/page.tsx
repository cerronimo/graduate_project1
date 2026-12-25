import ApplicationsList from "@/components/coordinator/applications-list";
import { getCoordinatorApplications } from "@/lib/coordinator/applications";

export default async function CoordinatorPage() {
  const result = await getCoordinatorApplications();
  // The layout shows the login redirect or access-denied screen.
  if (!result) return null;

  return <ApplicationsList applications={result.applications} unavailable={result.unavailable} awaitingAdvisor={result.awaitingAdvisor} />;
}
