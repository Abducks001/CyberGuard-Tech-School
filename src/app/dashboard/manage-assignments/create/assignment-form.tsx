
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Course = {
  id: string;
  title: string;
};

type AssignmentFormProps = {
  courses: Course[];
  instructorId: string;
  isAdmin: boolean;
};

export default function AssignmentForm({
  courses,
  instructorId,
  isAdmin,
}: AssignmentFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
    status: "draft" | "published"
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

    const { error: insertError } = await supabase
      .from("assignments")
      .insert({
        title: title.trim(),
        course_id: courseId,
        description: description.trim(),
        instructions: instructions.trim() || null,
        total_marks: marks,
        due_date: dueDate
          ? new Date(dueDate).toISOString()
          : null,
        instructor_id: instructorId,
        status,
      });

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    router.push("/dashboard/manage-assignments");
    router.refresh();
  }

  return (
    <form className="space-y-6">
      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Assignment title *
        </label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Linux Log Investigation"
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-gray-300">
          Select course *
        </label>
        <select
          required
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
        >
          <option value="">Choose a course</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        {courses.length === 0 && (
          <p className="mt-2 text-sm text-amber-400">
            No eligible courses found. Create or get assigned a course first.
          </p>
        )}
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
          placeholder="Explain what students are expected to do."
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
          placeholder="Add submission requirements and other instructions."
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
            Due date (optional)
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-white outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading || courses.length === 0}
          onClick={(e) =>
            handleSubmit(
              {
                preventDefault: () => {},
              } as React.FormEvent<HTMLFormElement>,
              "draft"
            )
          }
          className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white hover:bg-white/5 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save as draft"}
        </button>

        <button
          type="button"
          disabled={loading || courses.length === 0}
          onClick={(e) =>
            handleSubmit(
              {
                preventDefault: () => {},
              } as React.FormEvent<HTMLFormElement>,
              "published"
            )
          }
          className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Publish assignment"}
        </button>
      </div>
    </form>
  );
}
