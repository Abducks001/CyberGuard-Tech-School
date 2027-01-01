
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type GradingFormProps = {
  submissionId: string;
  totalMarks: number;
  initialMarks: number | null;
  initialFeedback: string | null;
  graderId: string;
};

export default function GradingForm({
  submissionId,
  totalMarks,
  initialMarks,
  initialFeedback,
  graderId,
}: GradingFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const [marks, setMarks] = useState(
    initialMarks?.toString() ?? ""
  );
  const [feedback, setFeedback] = useState(
    initialFeedback ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGrade(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const score = Number(marks);

    if (
      marks.trim() === "" ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > totalMarks
    ) {
      setError(`Enter a valid mark between 0 and ${totalMarks}.`);
      return;
    }

    setLoading(true);

    const { error: updateError } = await supabase
      .from("assignment_submissions")
      .update({
        marks_obtained: score,
        feedback: feedback.trim() || null,
        graded_at: new Date().toISOString(),
        graded_by: graderId,
        status: "graded",
      })
      .eq("id", submissionId);

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    router.refresh();
  }

  return (
    <form onSubmit={handleGrade} className="space-y-4">
      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Marks obtained (out of {totalMarks})
        </label>
        <input
          type="number"
          min="0"
          max={totalMarks}
          step="1"
          required
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Feedback for student
        </label>
        <textarea
          rows={4}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Explain the student's performance and areas to improve."
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
      >
        {loading ? "Saving..." : "Save grade"}
      </button>
    </form>
  );
}
