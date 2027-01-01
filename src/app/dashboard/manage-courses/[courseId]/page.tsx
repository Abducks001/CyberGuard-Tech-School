
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Clock3,
  Video,
  FileText,
  Pencil,
} from "lucide-react";

import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import DeleteLessonButton from "./delete-lesson-button";

type PageProps = {
  params: Promise<{
    courseId: string;
  }>;
};

export default async function CourseLessonsPage({
  params,
}: PageProps) {
  await requireStaffRole([
    "admin",
    "super_admin",
    "instructor",
  ]);

  const { courseId } = await params;
  const supabase = await createClient();

  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, title, description, status, level, duration_minutes")
    .eq("id", courseId)
    .single();

  if (courseError || !course) {
    notFound();
  }

  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select(
      "id, title, description, position, is_preview, video_url, resource_url"
    )
    .eq("course_id", courseId)
    .order("position", { ascending: true });

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard/manage-courses"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
      >
        <ArrowLeft size={17} />
        Back to Courses
      </Link>

      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
            COURSE LESSONS
          </p>

          <h1 className="mt-3 text-3xl font-bold text-white">
            {course.title}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
            {course.description || "Manage lessons for this course."}
          </p>

          <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
            <span className="rounded-full bg-white/5 px-3 py-1">
              {course.level}
            </span>

            <span className="rounded-full bg-white/5 px-3 py-1">
              {course.status}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1">
              <Clock3 size={13} />
              {course.duration_minutes} minutes
            </span>
          </div>
        </div>

        <Link
          href={`/dashboard/manage-courses/${courseId}/lessons/create`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#07110c] transition hover:bg-emerald-400"
        >
          <Plus size={18} />
          Add Lesson
        </Link>
      </header>

      <section className="rounded-2xl border border-white/10 bg-[#0b100e] p-5">
        <div className="flex items-center gap-3">
          <BookOpen size={22} className="text-emerald-400" />

          <div>
            <h2 className="font-bold text-white">
              Course Curriculum
            </h2>

            <p className="text-xs text-slate-500">
              {lessons?.length ?? 0} lessons created
            </p>
          </div>
        </div>
      </section>

      {lessonsError ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <p className="text-sm text-red-400">
            Unable to load course lessons. Please try again.
          </p>
        </div>
      ) : !lessons || lessons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] px-6 py-16 text-center">
          <BookOpen
            size={42}
            className="mx-auto text-emerald-400/60"
          />

          <h2 className="mt-5 text-xl font-bold text-white">
            No lessons yet
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Start building this course by adding its first lesson.
          </p>

          <Link
            href={`/dashboard/manage-courses/${courseId}/lessons/create`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#07110c] hover:bg-emerald-400"
          >
            <Plus size={18} />
            Add First Lesson
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {lessons.map((lesson) => (
            <article
              key={lesson.id}
              className="rounded-2xl border border-white/10 bg-[#0b100e] p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 font-bold text-emerald-400">
                    {lesson.position}
                  </div>

                  <div>
                    <h3 className="font-bold text-white">
                      {lesson.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {lesson.description || "No description added."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {lesson.video_url && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                          <Video size={13} />
                          Video
                        </span>
                      )}

                      {lesson.resource_url && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                          <FileText size={13} />
                          Resource
                        </span>
                      )}

                      {lesson.is_preview && (
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                          Free Preview
                        </span>
                      )}
                    </div>
                  </div>
                               </div>

                <Link
                  href={`/dashboard/manage-courses/${courseId}/lessons/${lesson.id}/edit`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400"
                >
                  <Pencil size={15} />
                  Edit Lesson
                </Link>
                <DeleteLessonButton
                  lessonId={lesson.id}
                  courseId={courseId}
                  lessonTitle={lesson.title}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
