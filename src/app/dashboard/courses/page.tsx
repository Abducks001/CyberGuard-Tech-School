
import Link from "next/link";
import {
  BookOpen,
  Clock3,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function CoursesPage() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: enrollments, error } = await supabase
    .from("enrollments")
    .select(`
      id,
      status,
      enrolled_at,
      courses (
        id,
        title,
        description,
        thumbnail_url,
        category,
        level,
        duration_minutes
      )
    `)
    .eq("student_id", user.id)
    .eq("status", "active")
    .order("enrolled_at", { ascending: false });

  if (error) {
    console.error("Courses retrieval failed:", error);
  }

  const courses = (enrollments ?? []).filter(
    (enrollment) => enrollment.courses !== null
  );

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          LEARNING WORKSPACE
        </p>
        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          My Courses
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          Access your enrolled courses and continue building your
          cybersecurity skills.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#0b100e] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
              <BookOpen size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Enrolled courses</p>
              <p className="text-2xl font-bold text-white">
                {courses.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0b100e] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Learning status</p>
              <p className="text-lg font-bold text-white">
                {courses.length > 0 ? "In progress" : "Ready to start"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <p className="text-sm text-red-400">
            We couldn't load your courses. Please try again later.
          </p>
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <BookOpen size={30} />
          </div>

          <h2 className="mt-6 text-xl font-bold text-white">
            No courses yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-400">
            You haven't enrolled in any courses yet. Your courses will
            appear here when you are enrolled.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((enrollment) => {
            const course = enrollment.courses[0];

             if (!course) return null;

            return (
              <article
                key={enrollment.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b100e]"
              >
                <div className="flex h-40 items-center justify-center bg-emerald-950/30">
                  {course.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <GraduationCap
                      size={48}
                      className="text-emerald-400/60"
                    />
                  )}
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                      {course.level}
                    </span>
                    {course.category && (
                      <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                        {course.category}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {course.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                      {course.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock3 size={15} />
                    {course.duration_minutes} minutes
                  </div>

                  <Link
                    href={`/dashboard/courses/${course.id}`}
                    className="flex items-center justify-between rounded-xl border border-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/10"
                  >
                    Continue learning
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

