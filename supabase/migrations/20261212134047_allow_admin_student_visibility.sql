create policy "Admins can view profiles"
on public.profiles for select to authenticated
using ((select public.has_role('admin'::public.user_role)));

create policy "Admins can view student profiles"
on public.student_profiles for select to authenticated
using ((select public.has_role('admin'::public.user_role)));
