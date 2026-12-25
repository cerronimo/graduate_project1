import { NextResponse, type NextRequest } from "next/server";
import { DOCUMENT_BUCKET } from "@/lib/documents/checklist";
import { isUuid } from "@/lib/review/decide";
import { createClient } from "@/lib/supabase/server";

// Opens an uploaded application document. Row access on public.documents and
// the bucket's read policy decide who may open it: the student, the assigned
// advisor, coordinator or evaluator, and admins. The signed link expires quickly.
export async function GET(_request: NextRequest, context: RouteContext<"/files/[documentId]">) {
  const { documentId } = await context.params;
  if (!isUuid(documentId)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });

  const { data: document } = await supabase
    .from("documents")
    .select("storage_path,file_name")
    .eq("id", documentId)
    .maybeSingle();
  if (!document?.storage_path) return new NextResponse("Not found", { status: 404 });

  const { data, error } = await supabase.storage.from(DOCUMENT_BUCKET).createSignedUrl(document.storage_path, 60);
  if (error || !data) return new NextResponse("Not found", { status: 404 });

  const response = NextResponse.redirect(data.signedUrl, 302);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
