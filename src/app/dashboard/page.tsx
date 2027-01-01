
import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowUpRight,
  BookOpen,
  ShieldCheck,
  ClipboardList,
  Users,
  Award,
  FolderOpen,
} from "lucide-react";

const learningAreas = [
  {
    title: "My Courses",
    description: "Access your cybersecurity courses and lessons.",
    icon: BookOpen,
    href: "/dashboard/courses",
  },
  {
    title: "Cyber Labs",
    description: "Build practical skills in safe learning environments.",
    icon: ShieldCheck,
    href: null,
  },
  {
    title: "Assignments",
    description: "View tasks and submit your completed work.",
    icon: ClipboardList,
    href: "/dashboard/assignments",
  },
  {
    title: "Community",
    description: "Connect and learn with other students.",
    icon: Users,
    href: null,
  },
  {
    title: "Certificates",
    description: "Access certificates you earn.",
    icon: Award,
    href: "/dashboard/certificates",
  },
  {
    title: "Resources",
    description: "Find your learning materials and resources.",
    icon: FolderOpen,
    href: null,
  },
];

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const fullName =
    profile?.full_name ??
    (user.user_metadata?.full_name as string | undefined) ??
    "Student";

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#10251b] via-[#0d1913] to-[#0b100e] p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
            CYBERGUARD TECH SCHOOL
          </p>

          <h1 className="mt-5 text-3xl font-bold leading-tight text-white sm:text-4xl">
            Welcome back, {fullName.split(" ")[0]}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Your cybersecurity learning journey continues here.
            Learn new concepts, practise your skills, and grow into
            a confident cybersecurity professional.
          </p>

          <Link
            href="/dashboard/profile"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#07110b] transition hover:bg-emerald-400"
          >
            Complete your profile
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-white">
            Your learning workspace
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Everything you need for your learning journey.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {learningAreas.map((area) => {
  const Icon = area.icon;

  const cardContent = (
    <>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
        <Icon size={21} />
      </div>

      <h3 className="mt-5 font-semibold text-white">
        {area.title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {area.description}
      </p>

      <p className="mt-5 text-xs font-medium text-slate-600">
        {area.href ? "Open learning area →" : "Coming soon"}
      </p>
    </>
  );

  return area.href ? (
    <Link
      key={area.title}
      href={area.href}
      className="block rounded-2xl border border-white/10 bg-[#101713] p-6 transition hover:border-emerald-500/30 hover:bg-[#142019]"
    >
      {cardContent}
    </Link>
  ) : (
    <article
      key={area.title}
      className="rounded-2xl border border-white/10 bg-[#101713] p-6 opacity-75"
    >
      {cardContent}
    </article>
  );
})}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#101713] p-6 sm:p-8">
        <p className="text-xs font-bold tracking-[0.2em] text-emerald-400">
          OUR MISSION
        </p>
        <h2 className="mt-3 text-2xl font-bold text-white">
          Learn. Practice. Defend.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          Develop the knowledge, practical experience, and discipline
          needed to understand cybersecurity and help protect the
          digital world.
        </p>
      </section>
    </div>
  );
}
