-- Add a column for private Storage object paths.
alter table public.assignment_submissions
add column evidence_path text;

-- Allow authenticated students to include the path when submitting.
grant insert (evidence_path)
on public.assignment_submissions
to authenticated;