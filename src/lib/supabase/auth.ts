
import { redirect } from "next/navigation";
import { createClient } from "./server";

export async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

export async function requireAuthenticatedUser() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireStaffRole(
  allowedRoles: string[]
) {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !profile || !allowedRoles.includes(profile.role)) {
    redirect("/dashboard");
  }

  return { user, role: profile.role };
}

