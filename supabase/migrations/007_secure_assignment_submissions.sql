-- Remove broad submission permissions
revoke insert, update
on public.assignment_submissions
from authenticated;

-- Students can only insert their own submission details.
grant insert (
  assignment_id,
  student_id,
  answer,
  evidence_url
)
on public.assignment_submissions
to authenticated;

-- Students can only edit their answer and evidence.
grant update (
  answer,
  evidence_url
)
on public.assignment_submissions
to authenticated;

-- Instructors and administrators can update grading fields.
grant update (
  marks_obtained,
  feedback,
  graded_at,
  graded_by,
  status
)
on public.assignment_submissions
to authenticated;

-- Validate marks against the assignment's maximum marks.
create or replace function public.validate_assignment_marks()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  maximum_marks integer;
begin
  if new.marks_obtained is not null then
    select a.total_marks
    into maximum_marks
    from public.assignments a
    where a.id = new.assignment_id;

    if maximum_marks is null
       or new.marks_obtained > maximum_marks then
      raise exception 'Marks cannot exceed the assignment total.';
    end if;
  end if;

  return new;
end;
$$;

create trigger validate_assignment_marks_trigger
before insert or update
on public.assignment_submissions
for each row
execute function public.validate_assignment_marks();

-- Restrict direct execution of the validation function.
revoke all on function public.validate_assignment_marks()
from public, anon, authenticated;