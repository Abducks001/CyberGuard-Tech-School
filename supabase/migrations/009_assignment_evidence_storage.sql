-- Create a private bucket for assignment evidence.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'assignment-evidence',
  'assignment-evidence',
  false,
  5242880,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
on conflict (id) do nothing;

-- Students can upload evidence into their own folder.
create policy "Students upload own assignment evidence"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'assignment-evidence'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.assignments a
    join public.enrollments e on e.course_id = a.course_id
    where a.id = ((storage.foldername(name))[2])::uuid
      and a.status = 'published'
      and e.student_id = (select auth.uid())
      and e.status = 'active'
      and (a.due_date is null or a.due_date >= now())
  )
);

-- Students and the relevant instructors can view evidence.
create policy "Authorized users view assignment evidence"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'assignment-evidence'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or exists (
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
  )
);