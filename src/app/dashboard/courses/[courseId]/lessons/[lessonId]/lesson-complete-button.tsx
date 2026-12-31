"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LessonCompleteButtonProps = {
  userId: string;
  lessonId: string;
  initialCompleted: boolean;
};

export default function LessonCompleteButton({
  userId,
  lessonId,
  initialCompleted,
}: LessonCompleteButtonProps) {
  const [completed, setCompleted] = useState(initialCompleted);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function markAsCompleted() {
    if (completed || saving) return;

    setSaving(true);
    setError("");

    const supabase = createClient();

    const { error: saveError } = await supabase
      .from("lesson_progress")
      .upsert(
        {
          student_id: userId,
          lesson_id: lessonId,
          completed: true,
          completed_at: new Date().toISOString(),
        },
        {
          onConflict: "student_id,lesson_id",
        }
      );

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }

    setCompleted(true);
    setSaving(false);
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={markAsCompleted}
        disabled={completed || saving}
        className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving
          ? "Saving progress..."
          : completed
            ? "✓ Lesson completed"
            : "Mark as completed"}
      </button>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}