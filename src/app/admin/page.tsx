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

  return (
    <AdminDashboard
      applications={applications}
      profiles={profiles ?? []}
      userCount={count}
      profileError={error?.message ?? null}
    />
  );
}
