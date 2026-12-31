-- Prevent students from changing grading information.
create or replace function public.protect_assignment_grading()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- Students cannot modify grading fields or ownership details.
  if (select auth.uid()) = old.student_id then

    if new.marks_obtained is distinct from old.marks_obtained
       or new.feedback is distinct from old.feedback
       or new.graded_at is distinct from old.graded_at
       or new.graded_by is distinct from old.graded_by
       or new.status is distinct from old.status
       or new.student_id is distinct from old.student_id
       or new.assignment_id is distinct from old.assignment_id then

      raise exception 'Students cannot modify grading information.';
    end if;

  end if;

  return new;
end;
$$;

create trigger protect_assignment_grading_trigger
before update on public.assignment_submissions
for each row
execute function public.protect_assignment_grading();

revoke all on function public.protect_assignment_grading()
from public, anon, authenticated;