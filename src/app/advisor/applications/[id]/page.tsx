import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ApplicationDetail from "@/components/advisor/application-detail";
import { getAdvisor, getAdvisorApplication } from "@/lib/advisor/applications";

export const metadata: Metadata = { title: "Başvuru İnceleme | STAMS" };

export default async function AdvisorApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  // The layout shows the login redirect or access-denied screen.
  if (!(await getAdvisor())) return null;

  const { id } = await params;
  const application = await getAdvisorApplication(id);
  if (!application) notFound();

  return <ApplicationDetail application={application} />;
}
