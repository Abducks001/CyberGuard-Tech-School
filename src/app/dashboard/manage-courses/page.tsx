
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Clock3,
  Pencil,
} from "lucide-react";
import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ManageCoursesPage() {
  const { user, role } = await requireStaffRole([
    "admin",
    "super_admin",
    "instructor",
  ]);

  const supabase = await createClient();

  let courseQuery = supabase
    .from("courses")
    .select(
      "id, title, description, category, level, status, duration_minutes, instructor_id, created_at"
    )
    .order("created_at", { ascending: false });

  if (role === "instructor") {
    courseQuery = courseQuery.eq("instructor_id", user.id);
  }

  const { data: courses, error } = await courseQuery;

  if (error) {
    console.error("Course retrieval failed:", error);
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
            COURSE ADMINISTRATION
          </p>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Manage Courses
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            Create, organize and manage your CyberGuard learning courses.
          </p>
        </div>

        <Link
          href="/dashboard/manage-courses/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#07110c] transition hover:bg-emerald-400"
        >
          <Plus size={18} />
          Create Course
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#0b100e] p-5">
          <div className="flex items-center gap-3">
            <BookOpen className="text-emerald-400" size={23} />
            <div>
              <p className="text-sm text-slate-400">Total courses</p>
              <p className="text-2xl font-bold text-white">
                {courses?.length ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0b100e] p-5">
          <div className="flex items-center gap-3">
            <Clock3 className="text-emerald-400" size={23} />
            <div>
              <p className="text-sm text-slate-400">Published courses</p>
              <p className="text-2xl font-bold text-white">
                {courses?.filter((course) => course.status === "published").length ?? 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <p className="text-sm text-red-400">
            Unable to load courses. Please try again.
          </p>
        </div>
      ) : !courses || courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] px-6 py-16 text-center">
          <BookOpen
            size={42}
            className="mx-auto text-emerald-400/60"
          />
          <h2 className="mt-5 text-xl font-bold text-white">
            No courses created yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-400">
            Start building your learning platform by creating your first course.
          </p>
          <Link
            href="/dashboard/manage-courses/create"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#07110c] hover:bg-emerald-400"
          >
            <Plus size={18} />
            Create your first course
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="rounded-2xl border border-white/10 bg-[#0b100e] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                  <BookOpen size={23} />
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  course.status === "published"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : course.status === "archived"
                    ? "bg-slate-500/10 text-slate-400"
                    : "bg-amber-500/10 text-amber-400"
                }`}>
                  {course.status}
                </span>
              </div>

              <h2 className="mt-5 text-lg font-bold text-white">
                {course.title}
              </h2>

              <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-400">
                {course.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                  {course.level}
                </span>
                {course.category && (
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                    {course.category}
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                <Clock3 size={15} />
                {course.duration_minutes} minutes
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <Link
                href={`/dashboard/manage-courses/${course.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
                >
                <Pencil size={15} />
                 Manage Lessons
               </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
