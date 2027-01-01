import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LockKeyhole,
} from "lucide-react";

import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: enrollment, error: enrollmentError } = await supabase
    .from("enrollments")
    .select("id, status")
    .eq("student_id", user.id)
    .eq("course_id", courseId)
    .eq("status", "active")
    .maybeSingle();

  if (enrollmentError) {
    console.error("Enrollment retrieval failed:", enrollmentError);
    return (
      <p className="text-red-400">
        Unable to verify your course enrollment.
      </p>
    );
  }

  if (!enrollment) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0b100e] p-8 text-center">
        <LockKeyhole className="mx-auto text-emerald-400" size={40} />
        <h1 className="mt-4 text-xl font-bold text-white">
          Course access unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          You must be enrolled in this course to access its lessons.
        </p>
        <Link
          href="/dashboard/courses"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400"
        >
          <ArrowLeft size={16} />
          Back to My Courses
        </Link>
      </div>
    );
  }

  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, title, description, category, level, duration_minutes")
    .eq("id", courseId)
    .maybeSingle();

  if (courseError) {
    console.error("Course retrieval failed:", courseError);
    return <p className="text-red-400">Unable to load this course.</p>;
  }

  if (!course) notFound();

  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, title, description, position, is_preview")
    .eq("course_id", courseId)
    .order("position", { ascending: true });

  const { data: progress, error: progressError } = await supabase
    .from("lesson_progress")
    .select("lesson_id, completed")
    .eq("student_id", user.id);

  if (lessonsError || progressError) {
    console.error("Learning data retrieval failed:", {
      lessonsError,
      progressError,
    });

    return (
      <p className="text-red-400">
        Unable to load your lessons and learning progress.
      </p>
    );
  }

  const completedIds = new Set(
    (progress ?? [])
      .filter((item) => item.completed)
      .map((item) => item.lesson_id)
  );

  const completedCount = (lessons ?? []).filter((lesson) =>
    completedIds.has(lesson.id)
  ).length;

  const nextLessonId = (lessons ?? []).find(
    (lesson) => !completedIds.has(lesson.id)
  )?.id;

  const totalLessons = lessons?.length ?? 0;

  const percentage =
    totalLessons > 0
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard/courses"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
      >
        <ArrowLeft size={17} />
        Back to My Courses
      </Link>

      <header className="rounded-2xl border border-white/10 bg-[#0b100e] p-6 sm:p-8">
        <div className="flex items-center gap-3 text-emerald-400">
          <GraduationCap size={24} />
          <span className="text-xs font-bold tracking-[0.2em]">
            COURSE OVERVIEW
          </span>
        </div>

        <h1 className="mt-5 text-3xl font-bold text-white sm:text-4xl">
          {course.title}
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-400">
          {course.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-400">
          <span className="flex items-center gap-2">
            <BookOpen size={17} className="text-emerald-400" />
            {totalLessons} lessons
          </span>

          <span className="flex items-center gap-2">
            <Clock3 size={17} className="text-emerald-400" />
            {course.duration_minutes} minutes
          </span>

          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
            {course.level}
          </span>
        </div>
      </header>

            {totalLessons > 0 && completedCount === totalLessons && (
        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={28} className="text-emerald-400" />
            <div>
              <h2 className="font-bold text-white">
                Congratulations! Course completed.
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                You have successfully completed all lessons in this course.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-white/10 bg-[#0b100e] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-white">Your learning progress</h2>
          <span className="text-sm font-semibold text-emerald-400">
            {percentage}%
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-3 text-xs text-slate-500">
          {completedCount} of {totalLessons} lessons completed
        </p>
      </section>

      <section>
        <h2 className="mb-5 text-xl font-bold text-white">
          Course lessons
        </h2>

        {totalLessons === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] p-10 text-center">
            <BookOpen className="mx-auto text-emerald-400" size={35} />
            <p className="mt-4 font-semibold text-white">
              No lessons available yet
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Your instructor has not added lessons to this course.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {lessons?.map((lesson) => {
              const completed = completedIds.has(lesson.id);
              const isNextLesson = lesson.id === nextLessonId;

              return (
                <Link
                  key={lesson.id}
                  href={`/dashboard/courses/${courseId}/lessons/${lesson.id}`}
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0b100e] p-4 transition hover:border-emerald-500/50 hover:bg-emerald-500/5"
                    >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-sm font-bold text-emerald-400">
                    {lesson.position}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-white">
                       {lesson.title}
                       {isNextLesson && (
                       <span className="ml-2 rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400">
                        CONTINUE LEARNING
                       </span>
                        )}
                    </h3>
                    {lesson.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                        {lesson.description}
                      </p>
                    )}
                  </div>

                  {completed ? (
                    <CheckCircle2
                      size={21}
                      className="shrink-0 text-emerald-400"
                    />
                  ) : (
                    <span className="shrink-0 text-xs text-slate-500">
                      Not completed
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}