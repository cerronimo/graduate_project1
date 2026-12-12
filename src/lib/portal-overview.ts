import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type PortalRole = "admin" | "coordinator";

export async function getPortalOverview(role: PortalRole) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/${role}`);
  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("full_name,role").eq("id", user.id).single();
  if (profileError || profile?.role !== role) redirect("/login");

  let applicationIds: string[] | null = null;
  if (role === "coordinator") {
    const { data: assignments, error: assignmentError } = await supabase.from("internship_assignments")
      .select("application_id").eq("coordinator_id", user.id);
    if (assignmentError) throw assignmentError;
    applicationIds = (assignments ?? []).map((assignment) => assignment.application_id);
  }

  if (applicationIds?.length === 0) return { name: profile.full_name ?? "Koordinatör", applications: [] };

  let query = supabase.from("internship_applications")
    .select("id,student_name,student_number,department,company_name,status,created_at")
    .order("created_at", { ascending: false });
  if (applicationIds) query = query.in("id", applicationIds);
  const { data: applications, error } = await query;
  if (error) throw error;
  return { name: profile.full_name ?? (role === "admin" ? "Yönetici" : "Koordinatör"), applications: applications ?? [] };
}
