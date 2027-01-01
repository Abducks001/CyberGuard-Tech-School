
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";

import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import LessonForm from "./lesson-form";

type PageProps = {
  params: Promise<{
    courseId: string;
  }>;
};

export default async function CreateLessonPage({
  params,
}: PageProps) {
  await requireStaffRole([
    "admin",
    "super_admin",
    "instructor",
  ]);

  const { courseId } = await params;
  const supabase = await createClient();

  const { data: course, error } = await supabase
    .from("courses")
    .select("id, title")
    .eq("id", courseId)
    .single();

  if (error || !course) {
    notFound();
  }

  const { data: lessons } = await supabase
    .from("lessons")
    .select("position")
    .eq("course_id", courseId)
    .order("position", { ascending: false })
    .limit(1);

  const nextPosition =
    (lessons?.[0]?.position ?? 0) + 1;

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
          <BookOpen size={25} />
        </div>

        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          COURSE CURRICULUM
        </p>

        <h1 className="mt-3 text-3xl font-bold text-white">
          Add New Lesson
        </h1>

        <p className="mt-3 text-sm text-slate-400">
          Adding a lesson to: {course.title}
        </p>
      </header>

      <LessonForm
        courseId={course.id}
        courseTitle={course.title}
        nextPosition={nextPosition}
      />
    </div>
  );
}
