import Link from "next/link";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  BookOpen,
} from "lucide-react";

import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AssignmentsPage() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: assignments, error } = await supabase
    .from("assignments")
    .select(`
      id,
      title,
      description,
      due_date,
      total_marks,
      status,
      courses (
        title
      ),
      assignment_submissions (
        id,
        status,
        marks_obtained,
        submitted_at
      )
    `)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Assignments retrieval failed:", error);
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          LEARNING TASKS
        </p>

        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          My Assignments
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          Complete your tasks, submit your work, and track your academic
          progress at CyberGuard Tech School.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <p className="text-sm text-red-400">
            Unable to load assignments. Please try again later.
          </p>
        </div>
      ) : !assignments || assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <ClipboardList size={32} />
          </div>

          <h2 className="mt-6 text-xl font-bold text-white">
            No assignments available
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-400">
            Your instructors have not published any assignments for your
            enrolled courses yet.
          </p>

          <Link
            href="/dashboard/courses"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
          >
            <BookOpen size={17} />
            View My Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {assignments.map((assignment) => {
            const course = assignment.courses[0];
            const submission = assignment.assignment_submissions[0];

            const isGraded = submission?.status === "graded";
            const isSubmitted = Boolean(submission);

            const isOverdue =
              assignment.due_date &&
              new Date(assignment.due_date).getTime() < Date.now();

            return (
              <article
                key={assignment.id}
                className="rounded-2xl border border-white/10 bg-[#0b100e] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                    <ClipboardList size={24} />
                  </div>

                  <span
                    className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium ${
                      isGraded
                        ? "bg-blue-500/10 text-blue-400"
                        : isSubmitted
                          ? "bg-emerald-500/10 text-emerald-400"
                          : isOverdue
                            ? "bg-red-500/10 text-red-400"
                            : "bg-yellow-500/10 text-yellow-400"
                    }`}
                  >
                    {isGraded ? (
                      <CheckCircle2 size={14} />
                    ) : isSubmitted ? (
                      <CheckCircle2 size={14} />
                    ) : isOverdue ? (
                      <AlertCircle size={14} />
                    ) : (
                      <Clock size={14} />
                    )}

                    {isGraded
                      ? "Graded"
                      : isSubmitted
                        ? "Submitted"
                        : isOverdue
                          ? "Overdue"
                          : "Pending"}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-bold text-white">
                  {assignment.title}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {course?.title ?? "CyberGuard Course"}
                </p>

                <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-400">
                  {assignment.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-sm">
                  <span className="text-slate-500">
                    Total marks: {assignment.total_marks}
                  </span>

                  {assignment.due_date ? (
                    <span className="flex items-center gap-2 text-slate-400">
                      <Clock size={15} />
                      {new Date(assignment.due_date).toLocaleDateString(
                        "en-GB"
                      )}
                    </span>
                  ) : (
                    <span className="text-slate-500">No deadline</span>
                  )}
                </div>

                {isGraded && (
                  <p className="mt-4 text-sm font-semibold text-emerald-400">
                    Your score: {submission.marks_obtained ?? 0}/
                    {assignment.total_marks}
                  </p>
                )}

                <Link
                  href={`/dashboard/assignments/${assignment.id}`}
                  className="mt-5 flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
                >
                  View Assignment
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}