
-- Allow authorised staff to delete evidence belonging to their assignments.
create policy "Authorized staff delete assignment evidence"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'assignment-evidence'
  and case
    when (storage.foldername(name))[2] ~*
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then exists (
      select 1
      from public.assignments a
      where a.id = ((storage.foldername(name))[2])::uuid
        and (
          a.instructor_id = (select auth.uid())
          or public.has_school_role(
            array['admin', 'super_admin']::public.user_role[]
          )
        )
    )
    else false
  end
);
