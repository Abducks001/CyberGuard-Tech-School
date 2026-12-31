-- ==========================================
-- CYBERGUARD TECH SCHOOL
-- AUTOMATIC CERTIFICATE ISSUANCE
-- Migration 004
-- ==========================================

CREATE OR REPLACE FUNCTION public.issue_course_certificate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    target_course_id uuid;
    total_lessons integer;
    incomplete_lessons integer;
BEGIN
    -- Only process completed lessons.
    IF NEW.completed IS DISTINCT FROM TRUE THEN
        RETURN NEW;
    END IF;

    -- Find the course containing this lesson.
    SELECT course_id
    INTO target_course_id
    FROM public.lessons
    WHERE id = NEW.lesson_id;

    IF target_course_id IS NULL THEN
        RETURN NEW;
    END IF;

    -- Confirm the student is actively enrolled.
    IF NOT EXISTS (
        SELECT 1
        FROM public.enrollments
        WHERE student_id = NEW.student_id
          AND course_id = target_course_id
          AND status = 'active'
    ) THEN
        RETURN NEW;
    END IF;

    -- Count all lessons in the course.
    SELECT COUNT(*)
    INTO total_lessons
    FROM public.lessons
    WHERE course_id = target_course_id;

    -- Do not issue certificates for empty courses.
    IF total_lessons = 0 THEN
        RETURN NEW;
    END IF;

    -- Check for incomplete lessons.
    SELECT COUNT(*)
    INTO incomplete_lessons
    FROM public.lessons AS l
    WHERE l.course_id = target_course_id
      AND NOT EXISTS (
          SELECT 1
          FROM public.lesson_progress AS lp
          WHERE lp.lesson_id = l.id
            AND lp.student_id = NEW.student_id
            AND lp.completed = TRUE
      );

    -- Issue certificate only when every lesson is completed.
    IF incomplete_lessons = 0 THEN
        INSERT INTO public.certificates (
            student_id,
            course_id
        )
        VALUES (
            NEW.student_id,
            target_course_id
        )
        ON CONFLICT (student_id, course_id)
        DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

-- Create the automatic issuance trigger.
DROP TRIGGER IF EXISTS trigger_issue_course_certificate
ON public.lesson_progress;

CREATE TRIGGER trigger_issue_course_certificate
AFTER INSERT OR UPDATE OF completed
ON public.lesson_progress
FOR EACH ROW
EXECUTE FUNCTION public.issue_course_certificate();

-- Prevent direct execution by application users.
REVOKE ALL ON FUNCTION public.issue_course_certificate()
FROM PUBLIC, anon, authenticated;