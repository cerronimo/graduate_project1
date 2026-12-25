-- STEP 2: Student uploads and Coordinator document verification.
-- Apply after 20261218100000_advisor_decision_and_coordinator_handoff.sql.
--
-- Files are kept in a private Supabase Storage bucket. Each object lives at
--   <application_id>/<checklist_item>/<random>-<file name>
-- and public.documents holds one row per application and checklist item that
-- points at the current object.
--
-- The checklist rules mirror src/lib/documents/checklist.ts. Change both together.

-- 1. Private bucket ----------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('application-documents', 'application-documents', false, 5242880,
        array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Per-item file references on documents -----------------------------------

alter table public.documents
  add column if not exists checklist_item text,
  add column if not exists storage_path text,
  add column if not exists file_size bigint,
  add column if not exists mime_type text,
  add column if not exists updated_at timestamptz not null default now();

alter table public.documents drop constraint if exists documents_checklist_item_check;
alter table public.documents add constraint documents_checklist_item_check
  check (checklist_item is null or checklist_item in
         ('acceptance', 'insurance', 'photo', 'id-copy', 'provizyon', 'bank-receipt'));

alter table public.documents drop constraint if exists documents_rejection_requires_reason;
alter table public.documents add constraint documents_rejection_requires_reason
  check (verification_status <> 'rejected' or nullif(btrim(rejection_reason), '') is not null) not valid;

create unique index if not exists documents_application_checklist_item_key
  on public.documents (application_id, checklist_item)
  where checklist_item is not null;

create unique index if not exists documents_storage_path_key
  on public.documents (storage_path)
  where storage_path is not null;

-- 3. Checklist rules (mirror of src/lib/documents/checklist.ts) --------------

-- Required items for one application. The provizyon result is required for
-- Turkish citizens; applications saved before the citizenship question was
-- added are treated as Turkish citizens, like the Documents page did.
create or replace function public.application_required_document_items(p_application_id uuid)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select array['acceptance', 'insurance', 'photo', 'id-copy']
         || case when coalesce(ia.application_details->>'isTurkishCitizen', 'yes') <> 'no'
                 then array['provizyon'] else array[]::text[] end
         || array['bank-receipt']
  from public.internship_applications ia
  where ia.id = p_application_id;
$$;

-- Required items that are not yet uploaded (p_require_verified = false) or not
-- yet verified (true), in checklist order. A rejected file counts as missing.
create or replace function public.application_missing_documents(p_application_id uuid, p_require_verified boolean)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(r.item order by r.ord), array[]::text[])
  from unnest(public.application_required_document_items(p_application_id)) with ordinality as r(item, ord)
  where not exists (
    select 1
    from public.documents d
    join storage.objects o
      on o.bucket_id = 'application-documents' and o.name = d.storage_path
    where d.application_id = p_application_id
      and d.checklist_item = r.item
      and case when p_require_verified
               then d.verification_status = 'verified'
               else d.verification_status <> 'rejected' end
  );
$$;

revoke all on function public.application_required_document_items(uuid) from public, anon, authenticated;
revoke all on function public.application_missing_documents(uuid, boolean) from public, anon, authenticated;

-- 4. Storage access policies -------------------------------------------------

-- The application id in an object path, or null if the path does not start with one.
create or replace function public.storage_application_id(p_name text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return split_part(p_name, '/', 1)::uuid;
exception when invalid_text_representation then
  return null;
end;
$$;

-- Students upload into their own draft or pending application, under a known item.
create or replace function public.can_upload_application_file(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select split_part(p_name, '/', 2) in ('acceptance', 'insurance', 'photo', 'id-copy', 'provizyon', 'bank-receipt')
     and exists (
       select 1 from public.internship_applications ia
       where ia.id = public.storage_application_id(p_name)
         and ia.student_id = (select auth.uid())
         and ia.status in ('draft', 'pending')
     );
$$;

-- The assigned coordinator may see an application's documents (rows and files)
-- only after the advisor has approved it.
create or replace function public.coordinator_can_access_application(p_application_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.internship_assignments a
    join public.application_approvals ap
      on ap.application_id = a.application_id
     and ap.approval_stage = 'advisor'
     and ap.status = 'approved'
    where a.application_id = p_application_id
      and a.coordinator_id = (select auth.uid())
  );
$$;

-- Who can read files, and therefore open them through /files/<id>, which signs
-- links with the user's own session (signing requires this select permission):
-- the student, the assigned advisor and evaluator, admins, and the assigned
-- coordinator after advisor approval.
create or replace function public.can_read_application_file(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
           select 1 from public.internship_applications ia
           where ia.id = public.storage_application_id(p_name)
             and ia.student_id = (select auth.uid()))
      or exists (
           select 1 from public.internship_assignments a
           where a.application_id = public.storage_application_id(p_name)
             and (select auth.uid()) in (a.advisor_id, a.evaluator_id))
      or public.coordinator_can_access_application(public.storage_application_id(p_name))
      or public.has_role('admin');
$$;

-- Students may remove their own files that no document row points at
-- (a replaced file, or an upload that was never attached).
create or replace function public.can_delete_application_file(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
           select 1 from public.internship_applications ia
           where ia.id = public.storage_application_id(p_name)
             and ia.student_id = (select auth.uid())
             and ia.status in ('draft', 'pending'))
     and not exists (select 1 from public.documents d where d.storage_path = p_name);
$$;

revoke all on function public.storage_application_id(text) from public, anon;
revoke all on function public.can_upload_application_file(text) from public, anon;
revoke all on function public.coordinator_can_access_application(uuid) from public, anon;
revoke all on function public.can_read_application_file(text) from public, anon;
revoke all on function public.can_delete_application_file(text) from public, anon;
grant execute on function public.storage_application_id(text) to authenticated;
grant execute on function public.can_upload_application_file(text) to authenticated;
grant execute on function public.coordinator_can_access_application(uuid) to authenticated;
grant execute on function public.can_read_application_file(text) to authenticated;
grant execute on function public.can_delete_application_file(text) to authenticated;

drop policy if exists "Students upload own application files" on storage.objects;
create policy "Students upload own application files"
on storage.objects for insert to authenticated
with check (bucket_id = 'application-documents' and public.can_upload_application_file(name));

drop policy if exists "Participants read application files" on storage.objects;
create policy "Participants read application files"
on storage.objects for select to authenticated
using (bucket_id = 'application-documents' and public.can_read_application_file(name));

drop policy if exists "Students delete unattached application files" on storage.objects;
create policy "Students delete unattached application files"
on storage.objects for delete to authenticated
using (bucket_id = 'application-documents' and public.can_delete_application_file(name));

-- No update policy: a replacement is a new object, so verified files never change in place.

-- Document rows: the existing "Staff view assigned documents" policy, unchanged
-- for the advisor, evaluator and admins, with the coordinator limited to
-- applications the advisor has approved.
drop policy if exists "Staff view assigned documents" on public.documents;
create policy "Staff view assigned documents"
on public.documents for select to authenticated
using (
  exists (
    select 1 from public.internship_assignments ia
    where ia.application_id = documents.application_id
      and (ia.advisor_id = (select auth.uid()) or ia.evaluator_id = (select auth.uid())))
  or (select public.coordinator_can_access_application(documents.application_id))
  or (select public.has_role('admin'::public.user_role))
);

-- 5. Attach an uploaded file to a checklist item ------------------------------
-- Returns the path of the file it replaced, if any, so the app can remove it.

create or replace function public.attach_application_document(
  p_application_id uuid,
  p_checklist_item text,
  p_storage_path text,
  p_file_name text
)
returns table (document_id uuid, replaced_path text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student_id uuid;
  v_status public.application_status;
  v_existing public.documents%rowtype;
  v_metadata jsonb;
  v_type public.document_type;
  v_file_name text := nullif(btrim(p_file_name), '');
begin
  if auth.uid() is null or not public.has_role('student') then
    raise exception 'Student authentication required' using errcode = '42501';
  end if;

  select student_id, status into v_student_id, v_status
  from public.internship_applications
  where id = p_application_id
  for update;

  if not found or v_student_id <> auth.uid() then
    raise exception 'Application not found' using errcode = 'P0002';
  end if;

  if v_status not in ('draft', 'pending') then
    raise exception 'Documents can no longer be changed for this application';
  end if;

  if p_checklist_item is null
     or p_checklist_item not in ('acceptance', 'insurance', 'photo', 'id-copy', 'provizyon', 'bank-receipt') then
    raise exception 'Unknown checklist item' using errcode = '22023';
  end if;

  if v_file_name is null then
    raise exception 'File name required' using errcode = '22023';
  end if;

  if p_storage_path is null
     or p_storage_path not like p_application_id::text || '/' || p_checklist_item || '/%' then
    raise exception 'File path does not match the application' using errcode = '22023';
  end if;

  select o.metadata into v_metadata
  from storage.objects o
  where o.bucket_id = 'application-documents' and o.name = p_storage_path;

  if not found then
    raise exception 'Uploaded file not found';
  end if;

  v_type := case p_checklist_item
              when 'acceptance' then 'acceptance_letter'
              when 'insurance' then 'insurance_document'
              when 'provizyon' then 'insurance_document'
              else 'other'
            end;

  select * into v_existing
  from public.documents
  where application_id = p_application_id and checklist_item = p_checklist_item
  for update;

  if found then
    if v_existing.verification_status = 'verified' then
      raise exception 'Verified documents cannot be replaced';
    end if;

    update public.documents
    set file_name = v_file_name,
        storage_path = p_storage_path,
        uploaded_by = auth.uid(),
        document_type = v_type,
        file_size = (v_metadata->>'size')::bigint,
        mime_type = v_metadata->>'mimetype',
        verification_status = 'pending',
        verified_by = null,
        verified_at = null,
        rejection_reason = null,
        updated_at = now()
    where id = v_existing.id;

    document_id := v_existing.id;
    replaced_path := nullif(v_existing.storage_path, p_storage_path);
  else
    insert into public.documents
      (application_id, uploaded_by, document_type, checklist_item, file_name,
       storage_path, file_size, mime_type)
    values
      (p_application_id, auth.uid(), v_type, p_checklist_item, v_file_name,
       p_storage_path, (v_metadata->>'size')::bigint, v_metadata->>'mimetype')
    returning id into document_id;

    replaced_path := null;
  end if;

  return next;
end;
$$;

revoke all on function public.attach_application_document(uuid, text, text, text) from public, anon;
grant execute on function public.attach_application_document(uuid, text, text, text) to authenticated;

-- 6. Coordinator verifies or rejects one document ----------------------------

create or replace function public.verify_application_document(
  p_document_id uuid,
  p_decision public.document_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_application_id uuid;
  v_application_status public.application_status;
  v_document public.documents%rowtype;
  v_reason text := nullif(btrim(p_reason), '');
begin
  if auth.uid() is null or not public.has_role('coordinator') then
    raise exception 'Coordinator role required' using errcode = '42501';
  end if;

  if p_decision is null or p_decision not in ('verified', 'rejected') then
    raise exception 'Invalid decision' using errcode = '22023';
  end if;

  if p_decision = 'rejected' and v_reason is null then
    raise exception 'A rejection reason is required' using errcode = '22023';
  end if;

  select application_id into v_application_id
  from public.documents where id = p_document_id;

  if not found then
    raise exception 'Document not found' using errcode = 'P0002';
  end if;

  -- Same lock order as review_application: application, then the row.
  select status into v_application_status
  from public.internship_applications
  where id = v_application_id
  for update;

  if v_application_status is distinct from 'pending' then
    raise exception 'Application is not pending';
  end if;

  if not exists (
    select 1 from public.internship_assignments ia
    where ia.application_id = v_application_id and ia.coordinator_id = auth.uid()
  ) then
    raise exception 'Reviewer is not assigned' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.application_approvals
    where application_id = v_application_id
      and approval_stage = 'coordinator'
      and status = 'pending'
  ) then
    raise exception 'Application is not awaiting coordinator review';
  end if;

  select * into v_document
  from public.documents
  where id = p_document_id
  for update;

  if v_document.checklist_item is null or v_document.storage_path is null then
    raise exception 'Document has no uploaded file';
  end if;

  if v_document.verification_status <> 'pending' then
    raise exception 'Document already reviewed';
  end if;

  update public.documents
  set verification_status = p_decision,
      verified_by = auth.uid(),
      verified_at = now(),
      rejection_reason = case when p_decision = 'rejected' then v_reason end,
      updated_at = now()
  where id = p_document_id;
end;
$$;

revoke all on function public.verify_application_document(uuid, public.document_status, text) from public, anon;
grant execute on function public.verify_application_document(uuid, public.document_status, text) to authenticated;

-- 7. Submission requires every applicable required document ------------------

create or replace function public.submit_internship_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student_id uuid;
  v_status public.application_status;
  v_missing text[];
begin
  select student_id, status into v_student_id, v_status
  from public.internship_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'Application not found' using errcode = 'P0002';
  end if;

  if v_student_id is distinct from auth.uid() then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  if not public.has_role('student') then
    raise exception 'Student role required' using errcode = '42501';
  end if;

  if v_status <> 'draft' then
    raise exception 'Only draft applications can be submitted';
  end if;

  v_missing := public.application_missing_documents(p_application_id, false);
  if cardinality(v_missing) > 0 then
    raise exception 'Missing required documents'
      using detail = array_to_string(v_missing, ','), hint = 'missing_documents';
  end if;

  -- The assignment trigger runs at the end of this statement, so the advisor
  -- is known before the approval row below is inserted.
  update public.internship_applications
  set status = 'pending', updated_at = now()
  where id = p_application_id;

  insert into public.application_approvals (application_id, approval_stage, status)
  values (p_application_id, 'advisor', 'pending');
end;
$$;

revoke all on function public.submit_internship_application(uuid) from public, anon;
grant execute on function public.submit_internship_application(uuid) to authenticated;

-- 8. Final coordinator approval requires every required document verified ----
-- Same as the Step 1 version plus the document check in the coordinator branch.

create or replace function public.review_application(
  p_approval_id uuid,
  p_decision public.approval_status,
  p_comment text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_approval public.application_approvals%rowtype;
  v_application_id uuid;
  v_application_status public.application_status;
  v_assigned_reviewer uuid;
  v_comment text := nullif(btrim(p_comment), '');
  v_missing text[];
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision' using errcode = '22023';
  end if;

  if p_decision = 'rejected' and v_comment is null then
    raise exception 'A rejection reason is required' using errcode = '22023';
  end if;

  select application_id into v_application_id
  from public.application_approvals
  where id = p_approval_id;

  if not found then
    raise exception 'Approval not found' using errcode = 'P0002';
  end if;

  select status into v_application_status
  from public.internship_applications
  where id = v_application_id
  for update;

  if not found or v_application_status <> 'pending' then
    raise exception 'Application is not pending';
  end if;

  select * into v_approval
  from public.application_approvals
  where id = p_approval_id
  for update;

  if v_approval.status <> 'pending' then
    raise exception 'Already reviewed';
  end if;

  if v_approval.approval_stage = 'advisor' then
    if not public.has_role('advisor') then
      raise exception 'Advisor role required' using errcode = '42501';
    end if;

    select ia.advisor_id into v_assigned_reviewer
    from public.internship_assignments ia
    where ia.application_id = v_application_id;

  elsif v_approval.approval_stage = 'coordinator' then
    if not public.has_role('coordinator') then
      raise exception 'Coordinator role required' using errcode = '42501';
    end if;

    if not exists (
      select 1 from public.application_approvals
      where application_id = v_application_id
        and approval_stage = 'advisor'
        and status = 'approved'
    ) then
      raise exception 'Advisor approval required';
    end if;

    select ia.coordinator_id into v_assigned_reviewer
    from public.internship_assignments ia
    where ia.application_id = v_application_id;

  else
    raise exception 'Invalid approval stage';
  end if;

  if v_assigned_reviewer is null or v_assigned_reviewer <> auth.uid() then
    raise exception 'Reviewer is not assigned' using errcode = '42501';
  end if;

  if v_approval.approval_stage = 'coordinator' and p_decision = 'approved' then
    v_missing := public.application_missing_documents(v_application_id, true);
    if cardinality(v_missing) > 0 then
      raise exception 'Required documents are not verified'
        using detail = array_to_string(v_missing, ','), hint = 'unverified_documents';
    end if;
  end if;

  update public.application_approvals
  set status = p_decision,
      comment = v_comment,
      reviewer_id = auth.uid(),
      reviewed_at = now()
  where id = p_approval_id;

  if p_decision = 'rejected' then
    update public.internship_applications
    set status = 'rejected', updated_at = now()
    where id = v_application_id;

  elsif v_approval.approval_stage = 'advisor' then
    insert into public.application_approvals (application_id, approval_stage, status)
    values (v_application_id, 'coordinator', 'pending');

  else
    update public.internship_applications
    set status = 'approved', updated_at = now()
    where id = v_application_id;
  end if;
end;
$$;

revoke all on function public.review_application(uuid, public.approval_status, text) from public, anon;
grant execute on function public.review_application(uuid, public.approval_status, text) to authenticated;
