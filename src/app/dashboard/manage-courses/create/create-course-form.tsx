
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Props = {
  userId: string;
  role: string;
};

export default function CreateCourseForm({ userId, role }: Props) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("beginner");
  const [duration, setDuration] = useState("0");
  const [status, setStatus] = useState("draft");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanTitle = title.trim();
    const cleanSlug = generateSlug(slug || title);

    if (!cleanTitle || !cleanSlug || !description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    const durationMinutes = Number(duration);

    if (!Number.isInteger(durationMinutes) || durationMinutes < 0) {
      setError("Duration must be a valid non-negative number.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const { error: insertError } = await supabase
      .from("courses")
      .insert({
        title: cleanTitle,
        slug: cleanSlug,
        description: description.trim(),
        category: category.trim() || null,
        level,
        duration_minutes: durationMinutes,
        status,
        instructor_id: role === "instructor" ? userId : null,
        created_by: userId,
      });

    if (insertError) {
      setError(
        insertError.code === "23505"
          ? "This course URL slug already exists. Choose another one."
          : insertError.message
      );
      setLoading(false);
      return;
    }

    router.push("/dashboard/manage-courses");
    router.refresh();
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#080d0b] px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500";

  const labelClass = "text-sm font-medium text-slate-300";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-white/10 bg-[#0b100e] p-6 sm:p-8"
    >
      <div>
        <label className={labelClass}>Course title *</label>
        <input
          required
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (!slug) setSlug(generateSlug(event.target.value));
          }}
          placeholder="e.g. Introduction to Cybersecurity"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Course URL slug *</label>
        <input
          required
          value={slug}
          onChange={(event) => setSlug(generateSlug(event.target.value))}
          placeholder="introduction-to-cybersecurity"
          className={inputClass}
        />
        <p className="mt-2 text-xs text-slate-500">
          Used in the course URL. Only lowercase letters, numbers and hyphens.
        </p>
      </div>

      <div>
        <label className={labelClass}>Course description *</label>
        <textarea
          required
          rows={5}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe what students will learn..."
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Category</label>
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          placeholder="e.g. Cybersecurity Fundamentals"
          className={inputClass}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Course level</label>
          <select
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            className={inputClass}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Duration (minutes)</label>
          <input
            type="number"
            min="0"
            step="1"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Course status</label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={inputClass}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <p className="mt-2 text-xs text-slate-500">
          Draft courses are not available to students.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/manage-courses"
          className="rounded-xl border border-white/10 px-5 py-3 text-center text-sm font-semibold text-slate-300 hover:bg-white/5"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-[#07110c] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creating course..." : "Create Course"}
        </button>
      </div>
    </form>
  );
}
