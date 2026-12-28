
import { requireAuthenticatedUser } from "@/lib/supabase/auth";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="border-b border-slate-800 pb-6">
          <p className="text-sm font-semibold tracking-widest text-green-400">
            CYBERGUARD TECH SCHOOL
          </p>

          <h1 className="mt-4 text-3xl font-bold">
            Student Dashboard
          </h1>

          <p className="mt-2 text-slate-400">
            Welcome to your cybersecurity learning space.
          </p>
          <div className="mt-5">
             <a href="/dashboard/profile" className="inline-flex items-center rounded-lg bg-green-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-green-400">
            Manage My Profile →
             </a>
          </div>
        </header>

        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">
            Welcome back!
          </h2>

          <p className="mt-3 text-slate-400">
            Signed in as: {user.email}
          </p>

          <p className="mt-4 text-sm text-green-400">
            Learn. Practice. Defend.
          </p>
        </section>

        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "My Courses",
              description: "Access your cybersecurity lessons.",
            },
            {
              title: "Cyber Labs",
              description: "Practice your technical skills safely.",
            },
            {
              title: "Assignments",
              description: "View and complete your assignments.",
            },
            {
              title: "Learning Progress",
              description: "Track your learning journey.",
            },
            {
              title: "Community",
              description: "Connect with fellow students.",
            },
            {
              title: "Certificates",
              description: "View your earned certificates.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <h3 className="font-semibold text-green-400">
                {item.title}
              </h3>

              <p className="mt-3 text-sm text-slate-400">
                {item.description}
              </p>

              <p className="mt-4 text-xs text-slate-500">
                Coming soon
              </p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
