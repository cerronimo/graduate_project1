alter table public.internship_applications
  add column if not exists student_name text,
  add column if not exists student_number text,
  add column if not exists department text,
  add column if not exists application_details jsonb not null default '{}'::jsonb;

alter table public.internship_assignments
  alter column assigned_by drop not null;

create or replace function public.assign_submitted_internship_application()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_advisor uuid;
  v_coordinator uuid;
  v_evaluator uuid;
begin
  if exists (
    select 1 from public.internship_assignments
    where application_id = new.id
  ) then
    return new;
  end if;

  select id into v_advisor from public.profiles
  where role = 'advisor' order by created_at, id limit 1;
  select id into v_coordinator from public.profiles
  where role = 'coordinator' order by created_at, id limit 1;
  select id into v_evaluator from public.profiles
  where role = 'evaluator' order by created_at, id limit 1;

  if v_advisor is null or v_coordinator is null or v_evaluator is null then
    raise exception 'An advisor, coordinator and evaluator must exist before submitting applications';
  end if;

  insert into public.internship_assignments
    (application_id, advisor_id, coordinator_id, evaluator_id, assigned_by)
  values (new.id, v_advisor, v_coordinator, v_evaluator, null);

  return new;
end;
$$;

revoke all on function public.assign_submitted_internship_application() from public, anon, authenticated;

create trigger assign_submitted_internship_application
after update of status on public.internship_applications
for each row
when (old.status = 'draft' and new.status = 'pending')
execute function public.assign_submitted_internship_application();
