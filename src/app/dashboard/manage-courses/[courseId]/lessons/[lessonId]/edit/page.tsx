
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";

import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import EditLessonForm from "./edit-lesson-form";

type PageProps = {
  params: Promise<{
    courseId: string;
    lessonId: string;
  }>;
};

export default async function EditLessonPage({
  params,
}: PageProps) {
  await requireStaffRole([
    "admin",
    "super_admin",
    "instructor",
  ]);

  const { courseId, lessonId } = await params;
  const supabase = await createClient();

  const { data: lesson, error } = await supabase
    .from("lessons")
    .select(
      "id, course_id, title, description, content, video_url, resource_url, position, is_preview"
    )
    .eq("id", lessonId)
    .eq("course_id", courseId)
    .single();

  if (error || !lesson) {
    notFound();
  }

  const { data: course } = await supabase
    .from("courses")
    .select("id, title")
    .eq("id", courseId)
    .single();

  if (!course) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        href={`/dashboard/manage-courses/${courseId}`}
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
      >
        <ArrowLeft size={17} />
        Back to Course
      </Link>

      <header>
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
          <Pencil size={24} />
        </div>

        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          COURSE CURRICULUM
        </p>

        <h1 className="mt-3 text-3xl font-bold text-white">
          Edit Lesson
        </h1>

        <p className="mt-3 text-sm text-slate-400">
          Update lesson details for: {course.title}
        </p>
      </header>

      <EditLessonForm
        courseId={course.id}
        lesson={lesson}
      />
    </div>
  );
}
