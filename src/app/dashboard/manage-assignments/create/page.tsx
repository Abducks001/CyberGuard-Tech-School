
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import AssignmentForm from "./assignment-form";

export default async function CreateAssignmentPage() {
  const { user, role } = await requireStaffRole([
    "instructor",
    "admin",
    "super_admin",
  ]);

  const supabase = await createClient();

  let courseQuery = supabase
    .from("courses")
    .select("id, title")
    .neq("status", "archived")
    .order("title");

  if (role === "instructor") {
    courseQuery = courseQuery.eq("instructor_id", user.id);
  }

  const { data: courses, error } = await courseQuery;

  if (error) {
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
          Create Assignment
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          Create an assignment for students enrolled in your course.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0d1510] p-5 sm:p-8">
        <AssignmentForm
          courses={courses ?? []}
          instructorId={user.id}
          isAdmin={role === "admin" || role === "super_admin"}
        />
      </div>
    </div>
  );
}
