
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Trash2 } from "lucide-react";

type DeleteLessonButtonProps = {
  lessonId: string;
  courseId: string;
  lessonTitle: string;
};

export default function DeleteLessonButton({
  lessonId,
  courseId,
  lessonTitle,
}: DeleteLessonButtonProps) {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${lessonTitle}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setLoading(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("lessons")
      .delete()
      .eq("id", lessonId)
      .eq("course_id", courseId);

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-500/20 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <Trash2 size={15} />
        )}
        {loading ? "Deleting..." : "Delete Lesson"}
      </button>

      {errorMessage && (
        <p className="max-w-xs text-xs text-red-400">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
