
import { requireStaffRole } from "@/lib/supabase/auth";
import CreateCourseForm from "./create-course-form";

export default async function CreateCoursePage() {
  const { user, role } = await requireStaffRole([
    "admin",
    "super_admin",
    "instructor",
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          COURSE ADMINISTRATION
        </p>
        <h1 className="mt-3 text-3xl font-bold text-white">
          Create Course
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-400">
          Add a new learning course to CyberGuard Tech School.
        </p>
      </header>

      <CreateCourseForm userId={user.id} role={role} />
    </div>
  );
}
