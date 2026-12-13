import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ApplicationDetail from "@/components/coordinator/application-detail";
import { getCoordinator, getCoordinatorApplication } from "@/lib/coordinator/applications";

export const metadata: Metadata = { title: "Koordinatör Başvuru İnceleme | STAMS" };

export default async function CoordinatorApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  // The layout shows the login redirect or access-denied screen.
  if (!(await getCoordinator())) return null;

  const { id } = await params;
  const application = await getCoordinatorApplication(id);
  if (!application) notFound();

  return <ApplicationDetail application={application} />;
}
