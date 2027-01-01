
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  title: string;
};

type Assignment = {
  id: string;
  title: string;
  course_id: string;
  description: string;
  instructions: string | null;
  total_marks: number;
  due_date: string | null;
  status: "draft" | "published" | "closed";
};

type Props = {
  assignment: Assignment;
  courses: Course[];
};

export default function EditAssignmentForm({
  assignment,
  courses,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState(assignment.title);
  const [courseId, setCourseId] = useState(assignment.course_id);
  const [description, setDescription] = useState(
    assignment.description
  );
  const [instructions, setInstructions] = useState(
    assignment.instructions ?? ""
  );
  const [totalMarks, setTotalMarks] = useState(
    String(assignment.total_marks)
  );
  const [dueDate, setDueDate] = useState(
    assignment.due_date
      ? new Date(assignment.due_date).toISOString().slice(0, 16)
      : ""
  );
  const [status, setStatus] = useState(assignment.status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (!title.trim() || !courseId || !description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    const marks = Number(totalMarks);

    if (!Number.isInteger(marks) || marks <= 0) {
      setError("Total marks must be a positive whole number.");
      return;
    }

    setLoading(true);

    const { error: updateError } = await supabase
      .from("assignments")
      .update({
        title: title.trim(),
        course_id: courseId,
        description: description.trim(),
        instructions: instructions.trim() || null,
        total_marks: marks,
        due_date: dueDate
          ? new Date(dueDate).toISOString()
          : null,
        status,
      })
      .eq("id", assignment.id);

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    router.push("/dashboard/manage-assignments");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Assignment title *
        </label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Course *
        </label>
        <select
          required
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Description *
        </label>
        <textarea
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Detailed instructions
        </label>
        <textarea
          rows={5}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Total marks *
          </label>
          <input
            required
            type="number"
            min="1"
            step="1"
            value={totalMarks}
            onChange={(e) => setTotalMarks(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Due date
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Assignment status
        </label>
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as Assignment["status"])
          }
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading || courses.length === 0}
          className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
        >
          {loading ? "Saving changes..." : "Save Changes"}
        </button>

        <button
          type="button"
          onClick={() =>
            router.push("/dashboard/manage-assignments")
          }
          className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
