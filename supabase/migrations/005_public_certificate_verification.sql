-- ==========================================
-- CYBERGUARD TECH SCHOOL
-- PUBLIC CERTIFICATE VERIFICATION
-- Migration 005
-- ==========================================

CREATE OR REPLACE FUNCTION public.verify_certificate(
    p_verification_code uuid
)
RETURNS TABLE (
    certificate_number text,
    student_name text,
    course_title text,
    issued_at timestamptz,
    verification_status text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT
        cert.certificate_number,
        COALESCE(profile.full_name, 'CyberGuard Student'),
        course.title,
        cert.issued_at,
        'Valid'::text
    FROM public.certificates AS cert
    INNER JOIN public.profiles AS profile
        ON profile.id = cert.student_id
    INNER JOIN public.courses AS course
        ON course.id = cert.course_id
    WHERE cert.verification_code = p_verification_code
    LIMIT 1;
$$;

-- Restrict function access.
REVOKE ALL ON FUNCTION public.verify_certificate(uuid)
FROM PUBLIC;

-- Allow public certificate verification.
GRANT EXECUTE ON FUNCTION public.verify_certificate(uuid)
TO anon, authenticated;