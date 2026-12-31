
"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  full_name: string;
  username: string | null;
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  role: string;
};

type ProfileFormProps = {
  userId: string;
  email: string;
  profile: Profile;
};

export default function ProfileForm({
  userId,
  email,
  profile,
}: ProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [username, setUsername] = useState(profile.username ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
     if (previewUrl) {
         URL.revokeObjectURL(previewUrl);
         }
     };
    }, [previewUrl]);

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CG";

function handleFileChange(file?: File) {
  if (!file) return;

  setErrorMessage("");
  setMessage("");

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage("Choose a JPEG, PNG or WebP image.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage("Your image must be 2 MB or smaller.");
    return;
  }

  setSelectedFile(file);
  setPreviewUrl(URL.createObjectURL(file));
}

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setErrorMessage("");
    setMessage("");

    const supabase = createClient();
    let newAvatarUrl = avatarUrl;

    try {
      if (selectedFile) {
        setUploading(true);

        const extension =
          selectedFile.type === "image/png"
            ? "png"
            : selectedFile.type === "image/webp"
              ? "webp"
              : "jpg";

        const filePath = `${userId}/avatar-${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(filePath, selectedFile, {
            cacheControl: "3600",
            contentType: selectedFile.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("avatars")
          .getPublicUrl(filePath);

        newAvatarUrl = data.publicUrl;
        setUploading(false);
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          username: username.trim() || null,
          phone: phone.trim() || null,
          bio: bio.trim() || null,
          avatar_url: newAvatarUrl,
        })
        .eq("id", userId);

      if (updateError) throw updateError;

      setAvatarUrl(newAvatarUrl);
      setSelectedFile(null);
      setMessage("Your profile has been updated successfully.");
      router.refresh();

    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  const currentAvatar = previewUrl || avatarUrl;
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-slate-700 bg-green-950 text-3xl font-bold text-green-400">
{currentAvatar ? (
  <img
    src={currentAvatar}
    alt="Profile picture"
    className="h-full w-full object-cover"
  />
) : (
  <UserRound size={42} strokeWidth={1.5} className="text-emerald-400" />
)}
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-semibold">
              {fullName || "Your name"}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {email}
            </p>

            <p className="mt-2 text-xs uppercase tracking-wider text-green-400">
              {profile.role.replaceAll("_", " ")}
            </p>

 <button
  type="button"
  onClick={() => fileInputRef.current?.click()}
  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-2.5 text-sm font-semibold text-emerald-400 transition hover:border-emerald-400/60 hover:bg-emerald-500/10"
>
  <Camera size={16} />
  Change profile photo
</button>

            <p className="mt-2 text-xs text-slate-500">
              JPEG, PNG or WebP · Maximum 2 MB
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) =>
                handleFileChange(event.target.files?.[0])
              }
            />
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-2xl border border-white/10 bg-[#0b100e] p-5 shadow-xl sm:p-8"
      >
        <div>
          <h2 className="text-xl font-semibold">
            Personal information
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Keep your learning profile up to date.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm text-slate-300">
              Full name
            </label>

            <input
              required
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
             className="w-full rounded-xl border border-white/10 bg-[#070b09] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
              placeholder="Enter your full name"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">
              Username
            </label>

            <input
              maxLength={30}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-green-500"
              placeholder="Choose a username"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">
              Email address
            </label>

            <input
              disabled
              value={email}
              className="w-full cursor-not-allowed rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-slate-500"
            />

            <p className="text-xs text-slate-500">
              Email is managed through account settings.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">
              Phone number
            </label>

            <input
              type="tel"
              maxLength={20}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-green-500"
              placeholder="+234..."
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-slate-300">
            About me
          </label>

          <textarea
            rows={4}
            maxLength={500}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className="w-full resize-y rounded-xl border border-white/10 bg-[#070b09] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
            placeholder="Tell us about your cybersecurity interests and learning goals..."
          />

          <p className="text-right text-xs text-slate-500">
            {bio.length}/500
          </p>
        </div>

        {errorMessage && (
          <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
            {errorMessage}
          </p>
        )}

        {message && (
          <p role="status" className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-[#07100b] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {uploading
            ? "Uploading photo..."
            : saving
              ? "Saving changes..."
              : "Save profile changes"}
        </button>
      </form>
    </div>
  );
}
