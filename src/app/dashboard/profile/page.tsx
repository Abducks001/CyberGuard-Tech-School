
import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "full_name, username, avatar_url, phone, bio, role"
    )
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    console.error("Profile retrieval failed:", error);
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-green-400">
            CYBERGUARD TECH SCHOOL
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            My Profile
          </h1>

          <p className="mt-2 text-slate-400">
            Manage your personal information and profile photo.
          </p>
        </header>

        <ProfileForm
          userId={user.id}
          email={user.email ?? ""}
          profile={profile}
        />
      </div>
    </main>
  );
}
