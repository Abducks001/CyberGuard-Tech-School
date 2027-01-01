
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import EditAssignmentForm from "./edit-assignment-form";

type PageProps = {
  params: Promise<{
    assignmentId: string;
  }>;
};

export default async function EditAssignmentPage({
  params,
}: PageProps) {
  const { assignmentId } = await params;

  const { user, role } = await requireStaffRole([
    "instructor",
    "admin",
    "super_admin",
  ]);

  const supabase = await createClient();

  const { data: assignment, error } = await supabase
    .from("assignments")
    .select(
      "id, title, course_id, description, instructions, total_marks, due_date, status, instructor_id"
    )
    .eq("id", assignmentId)
    .single();

  if (error || !assignment) {
    notFound();
  }

  if (
    role === "instructor" &&
    assignment.instructor_id !== user.id
  ) {
    redirect("/dashboard/manage-assignments");
  }

  const { data: courses, error: coursesError } = await supabase
    .from("courses")
    .select("id, title")
    .neq("status", "archived")
    .order("title");

  if (coursesError) {
    throw new Error("Unable to load courses.");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href="/dashboard/manage-assignments"
          className="text-sm text-emerald-400 hover:text-emerald-300"
        >
          ← Back to assignments
        </Link>

        <h1 className="mt-4 text-3xl font-bold text-white">
          Edit Assignment
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          Update assignment details and publication status.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0d1510] p-5 sm:p-8">
        <EditAssignmentForm
          assignment={assignment}
          courses={courses ?? []}
        />
      </div>
    </div>
  );
}
