-- STEP 1: Advisor decision and Coordinator handoff.
--
-- Problems fixed:
-- 1. submit_internship_application inserts the advisor approval without a
--    reviewer_id, and set_coordinator_reviewer only fills the coordinator stage,
--    so review_application rejected every advisor decision.
-- 2. If internship_assignments.advisor_id or coordinator_id is changed after
--    submission, the pending approval kept pointing at the old reviewer.
-- 3. A rejection could be saved without a reason.
--
-- The assignment table is now the authority for who reviews each stage.
-- reviewer_id on pending rows is kept in step with it, and on decided rows it
-- records who actually decided.

-- 1. Fill reviewer_id for both stages when an approval row is created. -------

create or replace function public.set_approval_reviewer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.reviewer_id is null then
    select case new.approval_stage
             when 'advisor' then ia.advisor_id
             when 'coordinator' then ia.coordinator_id
           end
    into new.reviewer_id
    from public.internship_assignments ia
    where ia.application_id = new.application_id;

    if new.reviewer_id is null then
      raise exception 'The % must be assigned before this approval can be created', new.approval_stage;
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.set_approval_reviewer() from public, anon, authenticated;

drop trigger if exists before_coordinator_approval_insert on public.application_approvals;
drop trigger if exists before_approval_insert_set_reviewer on public.application_approvals;
create trigger before_approval_insert_set_reviewer
before insert on public.application_approvals
for each row execute function public.set_approval_reviewer();

drop function if exists public.set_coordinator_reviewer();

-- 2. Keep pending approvals in step with reassignments. -----------------------

create or replace function public.sync_pending_approval_reviewers()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.application_approvals a
  set reviewer_id = case a.approval_stage
                      when 'advisor' then new.advisor_id
                      when 'coordinator' then new.coordinator_id
                    end
  where a.application_id = new.application_id
    and a.status = 'pending'
    and a.reviewer_id is distinct from case a.approval_stage
                                         when 'advisor' then new.advisor_id
                                         when 'coordinator' then new.coordinator_id
                                       end;
  return null;
end;
$$;

revoke all on function public.sync_pending_approval_reviewers() from public, anon, authenticated;

drop trigger if exists sync_pending_approval_reviewers on public.internship_assignments;
create trigger sync_pending_approval_reviewers
after insert or update of advisor_id, coordinator_id on public.internship_assignments
for each row execute function public.sync_pending_approval_reviewers();

-- 3. Repair existing pending rows (this also fixes the reassigned demo row). ---

update public.application_approvals a
set reviewer_id = case a.approval_stage
                    when 'advisor' then ia.advisor_id
                    when 'coordinator' then ia.coordinator_id
                  end
from public.internship_assignments ia
where ia.application_id = a.application_id
  and a.status = 'pending'
  and a.reviewer_id is distinct from case a.approval_stage
                                       when 'advisor' then ia.advisor_id
                                       when 'coordinator' then ia.coordinator_id
                                     end;

-- 4. A rejection must carry a non-blank reason. ------------------------------
-- NOT VALID: enforced for every new or changed row without failing on old data.

alter table public.application_approvals
  drop constraint if exists rejection_requires_comment;
alter table public.application_approvals
  add constraint rejection_requires_comment
  check (status <> 'rejected' or nullif(btrim(comment), '') is not null) not valid;

-- 5. review_application: check the assignment, the stage and the reason. ------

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

  -- Lock the application first, then the approval, so concurrent decisions on
  -- the same application run one after the other.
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
    -- set_approval_reviewer fills reviewer_id with the assigned coordinator.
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
