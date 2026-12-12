import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AssignedSubmission } from "@/lib/mock/evaluator";

export async function getAssignedSubmissions(): Promise<AssignedSubmission[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/evaluator/assigned");

  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("role").eq("id", user.id).single();
  if (profileError || profile?.role !== "evaluator") redirect("/login?next=/evaluator/assigned");

  const { data: assignments, error: assignmentsError } = await supabase.from("internship_assignments")
    .select("application_id").eq("evaluator_id", user.id);
  if (assignmentsError) throw assignmentsError;
  if (!assignments?.length) return [];

  const { data: applications, error: applicationsError } = await supabase.from("internship_applications")
    .select("id,student_name,student_number,department,company_name,created_at,status")
    .in("id", assignments.map((assignment) => assignment.application_id))
    .neq("status", "draft")
    .order("created_at", { ascending: false });
  if (applicationsError) throw applicationsError;

  return (applications ?? []).map((application) => ({
    id: application.id,
    name: application.student_name || "Öğrenci",
    studentNumber: application.student_number || "—",
    department: application.department || "—",
    company: application.company_name,
    submittedAt: application.created_at.slice(0, 10),
    status: application.status === "completed" ? "Tamamlandı" : application.status === "approved" ? "İnceleniyor" : "Bekliyor",
    report: false,
    logbook: false,
  }));
}
