import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Clock,
  Award,
} from "lucide-react";

import { notFound } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import AssignmentSubmissionForm from "./assignment-submission-form";

type PageProps = {
  params: Promise<{
    assignmentId: string;
  }>;
};

export default async function AssignmentDetailsPage({
  params,
}: PageProps) {
  const { assignmentId } = await params;

  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: assignment, error } = await supabase
    .from("assignments")
    .select(`
      id,
      title,
      description,
      instructions,
      due_date,
      total_marks,
      courses (
        title,
        category
      )
    `)
    .eq("id", assignmentId)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Assignment retrieval failed:", error);
  }

  if (!assignment) {
    notFound();
  }

  const { data: submission } = await supabase
    .from("assignment_submissions")
    .select(`
      id,
      answer,
      evidence_path,
      submitted_at,
      marks_obtained,
      feedback,
      status
    `)
    .eq("assignment_id", assignmentId)
    .eq("student_id", user.id)
    .maybeSingle();

    let evidenceUrl: string | null = null;

  if (submission?.evidence_path) {
    const { data: signedUrlData } = await supabase.storage
      .from("assignment-evidence")
      .createSignedUrl(submission.evidence_path, 300);

    evidenceUrl = signedUrlData?.signedUrl ?? null;
  }

  const course = assignment.courses[0];

  const isSubmitted = Boolean(submission);
  const isGraded = submission?.status === "graded";

  const isOverdue =
    assignment.due_date &&
    new Date(assignment.due_date).getTime() < Date.now();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Link
        href="/dashboard/assignments"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
      >
        <ArrowLeft size={17} />
        Back to Assignments
      </Link>

      <header className="rounded-2xl border border-white/10 bg-[#0b100e] p-6 sm:p-8">
        <div className="flex items-center gap-3 text-emerald-400">
          <ClipboardList size={22} />
          <span className="text-xs font-bold tracking-[0.2em]">
            ASSIGNMENT DETAILS
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
          {assignment.title}
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-400">
          {assignment.description}
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white/5 p-4">
            <BookOpen className="text-emerald-400" size={20} />
            <p className="mt-3 text-xs text-slate-500">Course</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {course?.title ?? "CyberGuard Course"}
            </p>
          </div>

          <div className="rounded-xl bg-white/5 p-4">
            <Award className="text-emerald-400" size={20} />
            <p className="mt-3 text-xs text-slate-500">Total Marks</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {assignment.total_marks} marks
            </p>
          </div>

          <div className="rounded-xl bg-white/5 p-4">
            <CalendarDays className="text-emerald-400" size={20} />
            <p className="mt-3 text-xs text-slate-500">Deadline</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {assignment.due_date
                ? new Date(assignment.due_date).toLocaleString("en-GB")
                : "No deadline"}
            </p>
          </div>
        </div>

        {isOverdue && !isSubmitted && (
          <p className="mt-5 flex items-center gap-2 text-sm text-red-400">
            <Clock size={16} />
            This assignment deadline has passed.
          </p>
        )}
      </header>

      {assignment.instructions && (
        <section className="rounded-2xl border border-white/10 bg-[#0b100e] p-6">
          <h2 className="text-lg font-bold text-white">
            Instructions
          </h2>

          <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-400">
            {assignment.instructions}
          </div>
        </section>
      )}

      {isSubmitted && submission ? (
        <section className="rounded-2xl border border-white/10 bg-[#0b100e] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              Your Submission
            </h2>

            <span className="rounded-full bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400">
              {isGraded ? "Graded" : "Submitted"}
            </span>
          </div>

          <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-400">
            {submission.answer || "No written answer provided."}
          </div>

          {evidenceUrl && (
            <a
              href={evidenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex text-sm font-semibold text-emerald-400 hover:text-emerald-300"
            >
              View submitted evidence
            </a>
          )}

          <p className="mt-5 text-xs text-slate-500">
            Submitted:{" "}
            {new Date(submission.submitted_at).toLocaleString("en-GB")}
          </p>

          {isGraded && (
            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
              <p className="text-sm font-semibold text-emerald-400">
                Your Score
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {submission.marks_obtained ?? 0} / {assignment.total_marks}
              </p>

              {submission.feedback && (
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold text-slate-400">
                    Instructor Feedback
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {submission.feedback}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-white/10 bg-[#0b100e] p-6">
          <h2 className="text-lg font-bold text-white">
            Submit Your Work
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Complete your answer and attach your practical evidence.
          </p>

          {isOverdue ? (
            <p className="mt-5 text-sm text-red-400">
              The submission deadline has passed.
            </p>
          ) : (
            <AssignmentSubmissionForm
              assignmentId={assignment.id}
              studentId={user.id}
            />
          )}
        </section>
      )}
    </div>
  );
}