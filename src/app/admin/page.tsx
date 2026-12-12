import { createClient } from "@/lib/supabase/server";
import { getPortalOverview } from "@/lib/portal-overview";
import AdminDashboard from "./admin-dashboard";

export default async function AdminPage() {
  const supabase = await createClient();
  const { applications } = await getPortalOverview("admin");
  const { data: profiles, count, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(50);
  const { data: students, error: studentsError } = await supabase
    .from("profiles")
    .select("id, full_name, email, created_at")
    .eq("role", "student")
    .order("created_at", { ascending: false });
  const { data: studentDetails, error: studentDetailsError } = await supabase
    .from("student_profiles")
    .select("id, student_number, department");

  const detailsById = new Map((studentDetails ?? []).map((item) => [item.id, item]));
  const studentRows = (students ?? []).map((student) => ({
    ...student,
    student_number: detailsById.get(student.id)?.student_number ?? null,
    department: detailsById.get(student.id)?.department ?? null,
  }));

  return (
    <AdminDashboard
      applications={applications}
      profiles={profiles ?? []}
      userCount={count}
      profileError={error?.message ?? null}
      students={studentRows}
      studentsError={studentsError?.message ?? studentDetailsError?.message ?? null}
    />
  );
}
