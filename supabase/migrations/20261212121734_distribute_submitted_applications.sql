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
  select p.id into v_coordinator from public.profiles p
  where p.role = 'coordinator'
  order by (select count(*) from public.internship_assignments ia where ia.coordinator_id = p.id), p.created_at desc, p.id desc limit 1;
  select p.id into v_evaluator from public.profiles p
  where p.role = 'evaluator'
  order by (select count(*) from public.internship_assignments ia where ia.evaluator_id = p.id), p.created_at desc, p.id desc limit 1;

  if v_advisor is null or v_coordinator is null or v_evaluator is null then
    raise exception 'An advisor, coordinator and evaluator must exist before submitting applications';
  end if;

  insert into public.internship_assignments
    (application_id, advisor_id, coordinator_id, evaluator_id, assigned_by)
  values (new.id, v_advisor, v_coordinator, v_evaluator, null);

  return new;
end;
$$;
