-- ASSIGNMENTS TABLE
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  instructions text,
  course_id uuid references public.courses(id) on delete cascade,
  instructor_id uuid references public.profiles(id) on delete set null,
  due_date timestamptz,
  total_marks integer not null default 100,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint assignments_total_marks_positive check (total_marks > 0)
);

-- ASSIGNMENT SUBMISSIONS TABLE
create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  answer text,
  evidence_url text,
  submitted_at timestamptz not null default now(),
  marks_obtained integer,
  feedback text,
  graded_at timestamptz,
  graded_by uuid references public.profiles(id) on delete set null,
  status text not null default 'submitted'
    check (status in ('submitted', 'graded', 'returned')),
  unique (assignment_id, student_id),
  constraint submission_marks_nonnegative check (marks_obtained is null or marks_obtained >= 0)
);

-- INDEXES
create index assignments_course_id_idx
on public.assignments(course_id);

create index assignments_status_idx
on public.assignments(status);

create index assignment_submissions_student_id_idx
on public.assignment_submissions(student_id);

create index assignment_submissions_assignment_id_idx
on public.assignment_submissions(assignment_id);

-- UPDATED AT TRIGGER
create trigger set_assignments_updated_at
before update on public.assignments
for each row
execute function public.set_updated_at();

-- ENABLE RLS
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;

-- PERMISSIONS
revoke all on public.assignments from anon, authenticated;
revoke all on public.assignment_submissions from anon, authenticated;

grant select, insert, update, delete
on public.assignments to authenticated;

grant select, insert, update
on public.assignment_submissions to authenticated;

-- ASSIGNMENT POLICIES

-- Students can view published assignments for courses they are enrolled in.
create policy "Students view published enrolled assignments"
on public.assignments
for select
to authenticated
using (
  status = 'published'
  and exists (
    select 1
    from public.enrollments e
    where e.course_id = assignments.course_id
      and e.student_id = (select auth.uid())
      and e.status = 'active'
  )
);

-- Instructors can view their own assignments.
create policy "Instructors view own assignments"
on public.assignments
for select
to authenticated
using (
  instructor_id = (select auth.uid())
  or public.has_school_role(array['admin', 'super_admin']::public.user_role[])
);

-- Instructors can create assignments.
create policy "Instructors create assignments"
on public.assignments
for insert
to authenticated
with check (
  (
    instructor_id = (select auth.uid())
    and public.has_school_role(
      array['instructor', 'admin', 'super_admin']::public.user_role[]
    )
  )
  or public.has_school_role(
    array['admin', 'super_admin']::public.user_role[]
  )
);

-- Instructors can update their own assignments.
create policy "Instructors update own assignments"
on public.assignments
for update
to authenticated
using (
  instructor_id = (select auth.uid())
  or public.has_school_role(array['admin', 'super_admin']::public.user_role[])
)
with check (
  instructor_id = (select auth.uid())
  or public.has_school_role(array['admin', 'super_admin']::public.user_role[])
);

-- Instructors can delete their own assignments.
create policy "Instructors delete own assignments"
on public.assignments
for delete
to authenticated
using (
  instructor_id = (select auth.uid())
  or public.has_school_role(array['admin', 'super_admin']::public.user_role[])
);

-- SUBMISSION POLICIES

-- Students can view their own submissions.
create policy "Students view own submissions"
on public.assignment_submissions
for select
to authenticated
using (
  student_id = (select auth.uid())
);

-- Instructors can view submissions for their assignments.
create policy "Instructors view assignment submissions"
on public.assignment_submissions
for select
to authenticated
using (
  exists (
    select 1
    from public.assignments a
    where a.id = assignment_submissions.assignment_id
      and (
        a.instructor_id = (select auth.uid())
        or public.has_school_role(
          array['admin', 'super_admin']::public.user_role[]
        )
      )
  )
);

-- Students can submit their own work.
create policy "Students submit own assignments"
on public.assignment_submissions
for insert
to authenticated
with check (
  student_id = (select auth.uid())
  and exists (
    select 1
    from public.assignments a
    join public.enrollments e on e.course_id = a.course_id
    where a.id = assignment_submissions.assignment_id
      and a.status = 'published'
      and e.student_id = (select auth.uid())
      and e.status = 'active'
      and (a.due_date is null or a.due_date >= now())
  )
);

-- Students can update their own submissions before grading.
create policy "Students update own ungraded submissions"
on public.assignment_submissions
for update
to authenticated
using (
  student_id = (select auth.uid())
  and status = 'submitted'
)
with check (
  student_id = (select auth.uid())
  and status = 'submitted'
);

-- Instructors can grade submissions.
create policy "Instructors grade submissions"
on public.assignment_submissions
for update
to authenticated
using (
  exists (
    select 1
    from public.assignments a
    where a.id = assignment_submissions.assignment_id
      and (
        a.instructor_id = (select auth.uid())
        or public.has_school_role(
          array['admin', 'super_admin']::public.user_role[]
        )
      )
  )
)
with check (
  exists (
    select 1
    from public.assignments a
    where a.id = assignment_submissions.assignment_id
      and (
        a.instructor_id = (select auth.uid())
        or public.has_school_role(
          array['admin', 'super_admin']::public.user_role[]
        )
      )
  )
);