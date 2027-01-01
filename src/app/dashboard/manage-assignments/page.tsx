
import Link from "next/link";
import {
  ClipboardList,
  Plus,
  Clock,
  BookOpen,
  Users,
} from "lucide-react";

import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ManageAssignmentsPage() {
  const { user, role } = await requireStaffRole([
    "super_admin",
    "admin",
    "instructor",
    "teaching_assistant",
  ]);

  const supabase = await createClient();

  let query = supabase
    .from("assignments")
    .select(`
      id,
      title,
      due_date,
      total_marks,
      status,
      created_at,
      courses (
        title
      ),
      assignment_submissions (
        id
      )
    `)
    .order("created_at", { ascending: false });

  if (role === "instructor") {
    query = query.eq("instructor_id", user.id);
  }

  const { data: assignments, error } = await query;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
            INSTRUCTOR WORKSPACE
          </p>

          <h1 className="mt-3 text-3xl font-bold text-white">
            Manage Assignments
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Create assignments and monitor student submissions.
          </p>
        </div>

        <Link
          href="/dashboard/manage-assignments/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
        >
          <Plus size={18} />
          Create Assignment
        </Link>
      </header>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <p className="text-sm text-red-400">
            Unable to load assignments. Please try again.
          </p>
        </div>
      ) : !assignments || assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] px-6 py-16 text-center">
          <ClipboardList
            size={35}
            className="mx-auto text-emerald-400"
          />

          <h2 className="mt-5 text-xl font-bold text-white">
            No assignments created yet
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Create your first assignment to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {assignments.map((assignment) => {
            const course = assignment.courses[0];

            return (
              <article
                key={assignment.id}
                className="rounded-2xl border border-white/10 bg-[#0b100e] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                    <ClipboardList size={23} />
                  </div>

                  <span className="rounded-full bg-white/5 px-3 py-2 text-xs text-slate-300">
                    {assignment.status}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-bold text-white">
                  {assignment.title}
                </h2>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                  <BookOpen size={15} />
                  {course?.title ?? "CyberGuard Course"}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      Total Marks
                    </p>
                    <p className="mt-1 font-semibold text-white">
                      {assignment.total_marks}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Submissions
                    </p>
                    <p className="mt-1 flex items-center gap-2 font-semibold text-white">
                      <Users size={15} />
                      {assignment.assignment_submissions.length}
                    </p>
                  </div>
                </div>

                {assignment.due_date && (
                  <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={14} />
                    Deadline:{" "}
                    {new Date(assignment.due_date).toLocaleDateString(
                      "en-GB"
                    )}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
