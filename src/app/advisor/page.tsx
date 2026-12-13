import ApplicationsList from "@/components/advisor/applications-list";
import { getAdvisorApplications } from "@/lib/advisor/applications";

export default async function AdvisorPage() {
  const result = await getAdvisorApplications();
  // The layout shows the login redirect or access-denied screen.
  if (!result) return null;

  return <ApplicationsList applications={result.applications} unavailable={result.unavailable} />;
}
