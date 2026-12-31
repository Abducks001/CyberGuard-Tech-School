"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Send, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AssignmentSubmissionFormProps = {
  assignmentId: string;
  studentId: string;
  initialAnswer?: string;
};

export default function AssignmentSubmissionForm({
  assignmentId,
  studentId,
  initialAnswer = "",
}: AssignmentSubmissionFormProps) {
  const router = useRouter();

  const [answer, setAnswer] = useState(initialAnswer);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!answer.trim() && !file) {
      setError("Write an answer or upload evidence before submitting.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const supabase = createClient();

    try {
      let evidencePath: string | null = null;

      if (file) {
        const allowedTypes = [
          "image/jpeg",
          "image/png",
          "image/webp",
          "application/pdf",
        ];

        if (!allowedTypes.includes(file.type)) {
          throw new Error("Only JPG, PNG, WEBP, and PDF files are allowed.");
        }

        if (file.size > 5 * 1024 * 1024) {
          throw new Error("File size must not exceed 5 MB.");
        }

        const extension = file.name.split(".").pop()?.toLowerCase() || "file";

        const filePath =
          `${studentId}/${assignmentId}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("assignment-evidence")
          .upload(filePath, file, {
            upsert: false,
          });

        if (uploadError) throw uploadError;

        evidencePath = filePath;
      }

      const { error: submissionError } = await supabase
        .from("assignment_submissions")
        .insert({
          assignment_id: assignmentId,
          student_id: studentId,
          answer: answer.trim(),
          evidence_path: evidencePath,
        });

      if (submissionError) throw submissionError;

      setSuccess("Your assignment has been submitted successfully!");
      setAnswer("");
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-white">
          Your Answer
        </label>

        <textarea
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          rows={8}
          placeholder="Write your assignment answer here..."
          className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-white">
          Upload Evidence (Optional)
        </label>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/20 p-6 text-center transition hover:border-emerald-500/50">
          <Upload className="mb-3 text-emerald-400" size={25} />

          <span className="text-sm font-medium text-white">
            {file ? file.name : "Choose a file"}
          </span>

          <span className="mt-2 text-xs text-slate-500">
            JPG, PNG, WEBP or PDF · Maximum 5 MB
          </span>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            className="hidden"
            onChange={(event) =>
              setFile(event.target.files?.[0] ?? null)
            }
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      {success && (
        <p role="status" className="text-sm text-emerald-400">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send size={18} />
            Submit Assignment
          </>
        )}
      </button>
    </form>
  );
}