
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  PlayCircle,
} from "lucide-react";

import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import LessonCompleteButton from "./lesson-complete-button";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("student_id", user.id)
    .eq("course_id", courseId)
    .eq("status", "active")
    .maybeSingle();

  if (!enrollment) notFound();

  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("id, course_id, title, description, content, video_url, resource_url, position")
    .eq("id", lessonId)
    .eq("course_id", courseId)
    .maybeSingle();

  if (error) {
    console.error("Lesson retrieval failed:", error);
    return <p className="text-red-400">Unable to load this lesson.</p>;
  }

  if (!lesson) notFound();

  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, title, position")
    .eq("course_id", courseId)
    .order("position", { ascending: true });

  if (lessonsError) {
    console.error("Lesson navigation retrieval failed:", lessonsError);
    return <p className="text-red-400">Unable to load lesson navigation.</p>;
  }

  const currentIndex = (lessons ?? []).findIndex(
    (item) => item.id === lessonId
  );

  const previousLesson =
    currentIndex > 0 ? lessons?.[currentIndex - 1] : null;

  const nextLesson =
    currentIndex >= 0 && currentIndex < (lessons?.length ?? 0) - 1
      ? lessons?.[currentIndex + 1]
      : null;

  const { data: progress } = await supabase
    .from("lesson_progress")
    .select("completed")
    .eq("student_id", user.id)
    .eq("lesson_id", lessonId)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Link
        href={`/dashboard/courses/${courseId}`}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-emerald-400"
      >
        <ArrowLeft size={17} />
        Back to course
      </Link>

      <header>
        <p className="text-xs font-bold tracking-[0.2em] text-emerald-400">
          LESSON {lesson.position}
        </p>
        <h1 className="mt-3 text-3xl font-bold text-white">
          {lesson.title}
        </h1>
        {lesson.description && (
          <p className="mt-3 text-sm leading-7 text-slate-400">
            {lesson.description}
          </p>
        )}
      </header>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b100e]">
        {lesson.video_url ? (
          <div className="aspect-video bg-black">
            <video
              controls
              preload="metadata"
              className="h-full w-full"
              controlsList="nodownload"
            >
              <source src={lesson.video_url} />
              Your browser does not support video playback.
            </video>
          </div>
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center bg-[#070b09] text-center">
            <PlayCircle size={52} className="text-emerald-400" />
            <p className="mt-4 font-semibold text-white">
              No video available
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Your instructor has not added a video to this lesson.
            </p>
          </div>
        )}
      </section>

      {lesson.content && (
        <section className="rounded-2xl border border-white/10 bg-[#0b100e] p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <BookOpen className="text-emerald-400" size={22} />
            <h2 className="text-xl font-bold text-white">
              Learning materials
            </h2>
          </div>
          <div className="whitespace-pre-wrap text-sm leading-8 text-slate-300">
            {lesson.content}
          </div>
        </section>
      )}

      {lesson.resource_url && (
        <a
          href={lesson.resource_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b100e] p-5 text-emerald-400 transition hover:bg-emerald-500/5"
        >
          <FileText size={22} />
          <span className="flex-1 text-sm font-semibold">
            Download lesson resource
          </span>
          <ExternalLink size={17} />
        </a>
      )}

      <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0b100e] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-bold text-white">Lesson completion</h2>
          <p className="mt-1 text-sm text-slate-400">
            Mark this lesson as completed when you finish it.
          </p>
        </div>

        <LessonCompleteButton
          userId={user.id}
          lessonId={lessonId}
          initialCompleted={progress?.completed ?? false}
        />
      </section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {previousLesson ? (
          <Link
            href={`/dashboard/courses/${courseId}/lessons/${previousLesson.id}`}
            className="rounded-xl border border-white/10 bg-[#0b100e] px-5 py-3 text-center text-sm font-semibold text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-400"
          >
            ← Previous lesson
          </Link>
        ) : (
          <span className="text-sm text-slate-500">
            This is the first lesson.
          </span>
        )}

        {nextLesson ? (
          <Link
            href={`/dashboard/courses/${courseId}/lessons/${nextLesson.id}`}
            className="rounded-xl bg-emerald-500 px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-emerald-400"
          >
            Next lesson →
          </Link>
        ) : (
          <span className="text-sm font-semibold text-emerald-400">
            🎉 You have reached the final lesson!
          </span>
        )}
      </div>
    </div>
  );
}
