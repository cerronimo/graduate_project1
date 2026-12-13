import "server-only";
import { cache } from "react";
import { getCurrentProfile, getRoleHome } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export const COORDINATOR_HOME = "/coordinator";

export type CoordinatorApplication = {
  id: string;
  student_name: string | null;
  student_number: string | null;
  department: string | null;
  company_name: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  created_at: string;
};

export type CoordinatorApplicationDetail = CoordinatorApplication & {
  company_address: string | null;
  academicYear: string | null;
  serviceArea: string | null;
  supervisor: string | null;
  workingDays: string | null;
  areas: string[] | null;
  otherArea: string | null;
};

const listColumns = "id,student_name,student_number,department,company_name,start_date,end_date,status,created_at";

// application_details also holds the ID number and home address, so only the
// keys shown on the page are selected.
const detailColumns: string = [
  listColumns,
  "company_address",
  "academicYear:application_details->>academicYear",
  "serviceArea:application_details->>serviceArea",
  "supervisor:application_details->>employerName",
  "workingDays:application_details->>workingDays",
  "areas:application_details->areas",
  "otherArea:application_details->>otherArea",
].join(",");

/** The signed-in user's profile, or null unless they are a coordinator. */
export const getCoordinator = cache(async () => {
  const profile = await getCurrentProfile();
  return profile && getRoleHome(profile) === COORDINATOR_HOME ? profile : null;
});

/**
 * Applications assigned to the signed-in coordinator, newest first. Null if the user is not a coordinator.
 * Coordinators are assigned at submission, so this is not a list of advisor-approved applications.
 */
export async function getCoordinatorApplications() {
  const coordinator = await getCoordinator();
  if (!coordinator) return null;

  const supabase = await createClient();
  const { data: assignments, error: assignmentsError } = await supabase
    .from("internship_assignments")
    .select("application_id")
    .eq("coordinator_id", coordinator.id);
  if (assignmentsError) throw new Error(`Could not load assignments: ${assignmentsError.message}`);
  if (!assignments.length) return { applications: [], unavailable: 0 };

  const ids = [...new Set(assignments.map((assignment) => assignment.application_id as string))];
  const { data, error } = await supabase
    .from("internship_applications")
    .select(listColumns)
    .in("id", ids)
    .order("created_at", { ascending: false })
    .overrideTypes<CoordinatorApplication[], { merge: false }>();
  if (error) throw new Error(`Could not load applications: ${error.message}`);

  return {
    applications: data.filter((application) => application.status !== "draft"),
    // Assigned rows the database did not return, for example because of an access policy.
    unavailable: ids.length - data.length,
  };
}

/** One assigned application, or null if it does not exist or is not assigned to the signed-in coordinator. */
export async function getCoordinatorApplication(id: string) {
  const coordinator = await getCoordinator();
  if (!coordinator) return null;

  const supabase = await createClient();
  const { data: assignments, error: assignmentError } = await supabase
    .from("internship_assignments")
    .select("application_id")
    .eq("coordinator_id", coordinator.id)
    .eq("application_id", id)
    .limit(1);
  // 22P02: the id in the URL is not a valid id.
  if (assignmentError?.code === "22P02") return null;
  if (assignmentError) throw new Error(`Could not load the assignment: ${assignmentError.message}`);
  if (!assignments.length) return null;

  const { data, error } = await supabase
    .from("internship_applications")
    .select(detailColumns)
    .eq("id", id)
    .neq("status", "draft")
    .maybeSingle()
    .overrideTypes<CoordinatorApplicationDetail, { merge: false }>();
  if (error) throw new Error(`Could not load the application: ${error.message}`);
  return data;
}
