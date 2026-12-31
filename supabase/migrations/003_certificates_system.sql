-- ==========================================
-- CYBERGUARD TECH SCHOOL
-- CERTIFICATE SYSTEM
-- Migration 003
-- ==========================================

CREATE TABLE IF NOT EXISTS public.certificates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    student_id uuid NOT NULL
        REFERENCES public.profiles(id) ON DELETE RESTRICT,

    course_id uuid NOT NULL
        REFERENCES public.courses(id) ON DELETE RESTRICT,

    certificate_number text NOT NULL UNIQUE
        DEFAULT (
            'CGTS-' ||
            upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
        ),

    verification_code uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),

    issued_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT certificates_one_per_course
        UNIQUE (student_id, course_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS certificates_student_id_idx
    ON public.certificates(student_id);

CREATE INDEX IF NOT EXISTS certificates_course_id_idx
    ON public.certificates(course_id);

-- Enable Row Level Security
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Students can view their own certificates.
CREATE POLICY "Students can view own certificates"
ON public.certificates
FOR SELECT
TO authenticated
USING (student_id = auth.uid());

-- Administrators and instructors can view certificates.
CREATE POLICY "School staff can view certificates"
ON public.certificates
FOR SELECT
TO authenticated
USING (
    public.has_school_role(
        ARRAY[
            'super_admin',
            'admin',
            'instructor',
            'teaching_assistant'
        ]::public.user_role[]
    )
);

-- Authenticated users receive read-only table access.
GRANT SELECT ON public.certificates TO authenticated;

-- No direct student INSERT, UPDATE or DELETE permissions.
REVOKE INSERT, UPDATE, DELETE
ON public.certificates FROM anon, authenticated;