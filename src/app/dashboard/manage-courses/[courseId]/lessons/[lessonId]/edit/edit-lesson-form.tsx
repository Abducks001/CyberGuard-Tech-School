
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Save } from "lucide-react";

type Lesson = {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  content: string | null;
  video_url: string | null;
  resource_url: string | null;
  position: number;
  is_preview: boolean;
};

type EditLessonFormProps = {
  courseId: string;
  lesson: Lesson;
};

export default function EditLessonForm({
  courseId,
  lesson,
}: EditLessonFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState(lesson.title);
  const [description, setDescription] = useState(
    lesson.description ?? ""
  );
  const [content, setContent] = useState(
    lesson.content ?? ""
  );
  const [videoUrl, setVideoUrl] = useState(
    lesson.video_url ?? ""
  );
  const [resourceUrl, setResourceUrl] = useState(
    lesson.resource_url ?? ""
  );
  const [position, setPosition] = useState(lesson.position);
  const [isPreview, setIsPreview] = useState(
    lesson.is_preview
  );
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Please enter a lesson title.");
      return;
    }

    if (!Number.isInteger(position) || position < 1) {
      setErrorMessage(
        "Lesson position must be a positive number."
      );
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("lessons")
      .update({
        title: title.trim(),
        description: description.trim() || null,
        content: content.trim() || null,
        video_url: videoUrl.trim() || null,
        resource_url: resourceUrl.trim() || null,
        position,
        is_preview: isPreview,
        updated_at: new Date().toISOString(),
      })
      .eq("id", lesson.id)
      .eq("course_id", courseId);

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    router.push(`/dashboard/manage-courses/${courseId}`);
    router.refresh();
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#101713] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-6 font-semibold text-white">
          Lesson Information
        </h2>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Lesson Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe what students will learn..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Lesson Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              placeholder="Write the lesson content here..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-5 font-semibold text-white">
          Learning Resources
        </h2>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Video URL
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Downloadable Resource URL
            </label>
            <input
              type="url"
              value={resourceUrl}
              onChange={(e) => setResourceUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
        <h2 className="mb-5 font-semibold text-white">
          Lesson Settings
        </h2>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Lesson Position
            </label>
            <input
              type="number"
              min={1}
              value={position}
              onChange={(e) =>
                setPosition(Number(e.target.value))
              }
              className={inputClass}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={isPreview}
              onChange={(e) =>
                setIsPreview(e.target.checked)
              }
              className="mt-1 size-4 accent-emerald-500"
            />
            <span>
              <span className="block text-sm font-medium text-white">
                Make this a preview lesson
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Allow visitors to view this lesson before enrolling.
              </span>
            </span>
          </label>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() =>
            router.push(
              `/dashboard/manage-courses/${courseId}`
            )
          }
          disabled={loading}
          className="rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Updating Lesson...
            </>
          ) : (
            <>
              <Save size={17} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  );
}
