
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffRole } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import GradingForm from "./grading-form";

type PageProps = {
  params: Promise<{
    assignmentId: string;
  }>;
};

export default async function AssignmentGradingPage({
  params,
}: PageProps) {
  const { assignmentId } = await params;

  const { user, role } = await requireStaffRole([
    "instructor",
    "admin",
    "super_admin",
  ]);

  const supabase = await createClient();

  const { data: assignment, error: assignmentError } =
    await supabase
      .from("assignments")
      .select(
        "id, title, description, instructions, course_id, instructor_id, due_date, total_marks, status, created_at"
      )
      .eq("id", assignmentId)
      .single();

  if (assignmentError || !assignment) {
    notFound();
  }

  const { data: course } = await supabase
    .from("courses")
    .select("title")
    .eq("id", assignment.course_id)
    .maybeSingle();

  const { data: submissions, error: submissionsError } =
    await supabase
      .from("assignment_submissions")
      .select(
        "id, student_id, answer, evidence_path, submitted_at, marks_obtained, feedback, graded_at, status"
      )
      .eq("assignment_id", assignmentId)
      .order("submitted_at", { ascending: false });

  if (submissionsError) {
    throw new Error("Unable to load assignment submissions.");
  }

  const studentIds = [
    ...new Set((submissions ?? []).map((item) => item.student_id)),
  ];

  const { data: students } =
    studentIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name, username")
          .in("id", studentIds)
      : { data: [] };

  const studentMap = new Map(
    (students ?? []).map((student) => [student.id, student])
  );

  const submissionDetails = await Promise.all(
    (submissions ?? []).map(async (submission) => {
      let evidenceUrl: string | null = null;

      if (submission.evidence_path) {
        const { data } = await supabase.storage
          .from("assignment-evidence")
          .createSignedUrl(submission.evidence_path, 3600);

        evidenceUrl = data?.signedUrl ?? null;
      }

      return {
        ...submission,
        evidenceUrl,
        student: studentMap.get(submission.student_id),
      };
    })
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <Link
          href="/dashboard/manage-assignments"
          className="text-sm text-emerald-400 hover:text-emerald-300"
        >
          ← Back to assignments
        </Link>

        <h1 className="mt-4 text-3xl font-bold text-white">
          {assignment.title}
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          Course: {course?.title ?? "Course unavailable"}
        </p>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0d1510] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">
            Assignment details
          </h2>

          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium capitalize text-emerald-400">
            {assignment.status}
          </span>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-300">
          {assignment.description}
        </p>

        {assignment.instructions && (
          <div className="mt-5 border-t border-white/10 pt-5">
            <h3 className="font-medium text-white">Instructions</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-400">
              {assignment.instructions}
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-5 text-sm text-gray-400">
          <p>
            Total marks:{" "}
            <span className="font-semibold text-white">
              {assignment.total_marks}
            </span>
          </p>

          <p>
            Submissions:{" "}
            <span className="font-semibold text-white">
              {submissionDetails.length}
            </span>
          </p>

          {assignment.due_date && (
            <p>
              Due:{" "}
              <span className="text-white">
                {new Date(assignment.due_date).toLocaleString()}
              </span>
            </p>
          )}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-xl font-semibold text-white">
          Student submissions
        </h2>

        {submissionDetails.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0d1510] p-8 text-center">
            <p className="text-gray-400">
              No students have submitted this assignment yet.
            </p>
          </div>
        ) : (
          submissionDetails.map((submission) => (
            <div
              key={submission.id}
              className="rounded-2xl border border-white/10 bg-[#0d1510] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">
                    {submission.student?.full_name ??
                      submission.student?.username ??
                      "Student"}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Submitted:{" "}
                    {new Date(submission.submitted_at).toLocaleString()}
                  </p>
                </div>

                <span className="rounded-full bg-white/5 px-3 py-1 text-xs capitalize text-gray-300">
                  {submission.status}
                </span>
              </div>

              <div className="mt-5">
                <h4 className="text-sm font-medium text-gray-300">
                  Student answer
                </h4>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-400">
                  {submission.answer || "No written answer provided."}
                </p>
              </div>

              {submission.evidenceUrl && (
                <div className="mt-4">
                  <a
                    href={submission.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-emerald-400 hover:text-emerald-300"
                  >
                    View uploaded evidence →
                  </a>
                </div>
              )}

              <div className="mt-6 border-t border-white/10 pt-5">
                <h4 className="mb-4 font-semibold text-white">
                  Grade submission
                </h4>

                <GradingForm
                  submissionId={submission.id}
                  totalMarks={assignment.total_marks}
                  initialMarks={submission.marks_obtained}
                  initialFeedback={submission.feedback}
                  graderId={user.id}
                />
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
