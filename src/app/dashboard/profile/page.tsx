
import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, username, avatar_url, phone, bio, role")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    console.error("Profile retrieval failed:", error);
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          ACCOUNT SETTINGS
        </p>

        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          My Profile
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-400">
          Manage your personal information, profile picture and
          student identity at CyberGuard Tech School.
        </p>
      </header>

      <ProfileForm
        userId={user.id}
        email={user.email ?? ""}
        profile={profile}
      />
    </div>
  );
}
