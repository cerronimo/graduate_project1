import DocumentsList, { type StudentApplication } from "@/components/student/documents-list";
import { loadReviewRecords } from "@/lib/review/load";
import { createClient } from "@/lib/supabase/server";

// The student's most recent application, its checklist documents and review decisions.
export default async function DocumentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  // The student layout sends signed-out users to the login page.
  if (!user) return null;

  const { data: application, error } = await supabase
    .from("internship_applications")
    .select("id,status,department,isTurkishCitizen:application_details->>isTurkishCitizen,workingDays:application_details->>workingDays")
    .eq("student_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()
    .overrideTypes<StudentApplication, { merge: false }>();
  if (error) throw new Error(`Could not load the application: ${error.message}`);

  const records = application ? await loadReviewRecords(supabase, [application.id]) : null;
  return (
    <DocumentsList
      application={application}
      documents={application && records ? records.documentsFor(application.id) : []}
      approvals={application && records ? records.approvalsFor(application.id) : []}
      documentsReady={records?.documentsReady ?? true}
    />
  );
}
