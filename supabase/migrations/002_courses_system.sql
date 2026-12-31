
-- ============================================
-- CYBERGUARD TECH SCHOOL
-- Migration 002: Courses and Learning System
-- ============================================

-- 1. ROLE CHECK HELPER
CREATE OR REPLACE FUNCTION public.has_school_role(
    allowed_roles public.user_role[]
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = (SELECT auth.uid())
        AND role = ANY(allowed_roles)
        AND is_active = TRUE
    );
$$;

REVOKE ALL ON FUNCTION public.has_school_role(public.user_role[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_school_role(public.user_role[]) TO authenticated;


-- 2. COURSES TABLE
CREATE TABLE public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    thumbnail_url TEXT,
    category TEXT,
    level TEXT NOT NULL DEFAULT 'beginner'
        CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'archived')),
    instructor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    duration_minutes INTEGER NOT NULL DEFAULT 0
        CHECK (duration_minutes >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. LESSONS TABLE
CREATE TABLE public.lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    content TEXT,
    video_url TEXT,
    resource_url TEXT,
    position INTEGER NOT NULL CHECK (position > 0),
    is_preview BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (course_id, position)
);


-- 4. STUDENT ENROLLMENTS TABLE
CREATE TABLE public.enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'completed', 'cancelled')),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,

    UNIQUE (student_id, course_id)
);


-- 5. LESSON PROGRESS TABLE
CREATE TABLE public.lesson_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (student_id, lesson_id)
);


-- 6. INDEXES
CREATE INDEX courses_status_idx ON public.courses(status);
CREATE INDEX courses_instructor_idx ON public.courses(instructor_id);
CREATE INDEX lessons_course_idx ON public.lessons(course_id);
CREATE INDEX enrollments_student_idx ON public.enrollments(student_id);
CREATE INDEX enrollments_course_idx ON public.enrollments(course_id);
CREATE INDEX lesson_progress_student_idx ON public.lesson_progress(student_id);


-- 7. UPDATED AT TRIGGERS
CREATE TRIGGER courses_updated_at
BEFORE UPDATE ON public.courses
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER lessons_updated_at
BEFORE UPDATE ON public.lessons
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER lesson_progress_updated_at
BEFORE UPDATE ON public.lesson_progress
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- 8. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;


-- 9. COURSE POLICIES

CREATE POLICY "Published courses are visible to students"
ON public.courses FOR SELECT
TO authenticated
USING (
    status = 'published'
    OR instructor_id = (SELECT auth.uid())
    OR public.has_school_role(
        ARRAY['admin', 'super_admin']::public.user_role[]
    )
);

CREATE POLICY "Instructors can create courses"
ON public.courses FOR INSERT
TO authenticated
WITH CHECK (
    created_by = (SELECT auth.uid())
    AND (
        instructor_id = (SELECT auth.uid())
        OR public.has_school_role(
            ARRAY['admin', 'super_admin']::public.user_role[]
        )
    )
);

CREATE POLICY "Course owners and admins can update courses"
ON public.courses FOR UPDATE
TO authenticated
USING (
    instructor_id = (SELECT auth.uid())
    OR public.has_school_role(
        ARRAY['admin', 'super_admin']::public.user_role[]
    )
)
WITH CHECK (
    instructor_id = (SELECT auth.uid())
    OR public.has_school_role(
        ARRAY['admin', 'super_admin']::public.user_role[]
    )
);

CREATE POLICY "Admins can delete courses"
ON public.courses FOR DELETE
TO authenticated
USING (
    public.has_school_role(
        ARRAY['admin', 'super_admin']::public.user_role[]
    )
);


-- 10. LESSON POLICIES

CREATE POLICY "Students can view published course lessons"
ON public.lessons FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = lessons.course_id
        AND (
            c.status = 'published'
            OR c.instructor_id = (SELECT auth.uid())
            OR public.has_school_role(
                ARRAY['admin', 'super_admin']::public.user_role[]
            )
        )
    )
);

CREATE POLICY "Instructors can create lessons"
ON public.lessons FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = lessons.course_id
        AND (
            c.instructor_id = (SELECT auth.uid())
            OR public.has_school_role(
                ARRAY['admin', 'super_admin']::public.user_role[]
            )
        )
    )
);

CREATE POLICY "Instructors can update lessons"
ON public.lessons FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = lessons.course_id
        AND (
            c.instructor_id = (SELECT auth.uid())
            OR public.has_school_role(
                ARRAY['admin', 'super_admin']::public.user_role[]
            )
        )
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = lessons.course_id
        AND (
            c.instructor_id = (SELECT auth.uid())
            OR public.has_school_role(
                ARRAY['admin', 'super_admin']::public.user_role[]
            )
        )
    )
);

CREATE POLICY "Instructors can delete lessons"
ON public.lessons FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = lessons.course_id
        AND (
            c.instructor_id = (SELECT auth.uid())
            OR public.has_school_role(
                ARRAY['admin', 'super_admin']::public.user_role[]
            )
        )
    )
);


-- 11. ENROLLMENT POLICIES

CREATE POLICY "Students can view their enrollments"
ON public.enrollments FOR SELECT
TO authenticated
USING (
    student_id = (SELECT auth.uid())
    OR public.has_school_role(
        ARRAY['admin', 'super_admin', 'instructor']::public.user_role[]
    )
);

CREATE POLICY "Students can enroll in published courses"
ON public.enrollments FOR INSERT
TO authenticated
WITH CHECK (
    student_id = (SELECT auth.uid())
    AND status = 'active'
    AND EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = enrollments.course_id
        AND c.status = 'published'
    )
);


-- 12. LESSON PROGRESS POLICIES

CREATE POLICY "Students can view their own progress"
ON public.lesson_progress FOR SELECT
TO authenticated
USING (
    student_id = (SELECT auth.uid())
    OR public.has_school_role(
        ARRAY['admin', 'super_admin', 'instructor']::public.user_role[]
    )
);

CREATE POLICY "Enrolled students can record progress"
ON public.lesson_progress FOR INSERT
TO authenticated
WITH CHECK (
    student_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1
        FROM public.lessons l
        JOIN public.enrollments e
            ON e.course_id = l.course_id
        WHERE l.id = lesson_progress.lesson_id
        AND e.student_id = (SELECT auth.uid())
        AND e.status = 'active'
    )
);

CREATE POLICY "Students can update their own progress"
ON public.lesson_progress FOR UPDATE
TO authenticated
USING (
    student_id = (SELECT auth.uid())
)
WITH CHECK (
    student_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1
        FROM public.lessons l
        JOIN public.enrollments e
            ON e.course_id = l.course_id
        WHERE l.id = lesson_progress.lesson_id
        AND e.student_id = (SELECT auth.uid())
        AND e.status = 'active'
    )
);


-- 13. DATABASE PERMISSIONS
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.courses, public.lessons
TO authenticated;

GRANT SELECT, INSERT
ON public.enrollments
TO authenticated;

GRANT SELECT, INSERT, UPDATE
ON public.lesson_progress
TO authenticated;

-- ============================================
-- END OF MIGRATION 002
-- ============================================

