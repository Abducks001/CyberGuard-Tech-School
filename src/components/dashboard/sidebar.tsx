
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  LayoutDashboard,
  BookOpen,
  ShieldCheck,
  ClipboardList,
  Video,
  Users,
  Award,
  FolderOpen,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from "lucide-react";

type SidebarProps = {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
};

const studentNavigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Courses", href: "/dashboard/courses", icon: BookOpen },
  { name: "Cyber Labs", href: "/dashboard/labs", icon: ShieldCheck },
  { name: "Assignments", href: "/dashboard/assignments", icon: ClipboardList },
  { name: "Live Classes", href: "/dashboard/classes", icon: Video },
  { name: "Community", href: "/dashboard/community", icon: Users },
  { name: "Certificates", href: "/dashboard/certificates", icon: Award },
  { name: "Resources", href: "/dashboard/resources", icon: FolderOpen },
];

export default function Sidebar({
  fullName,
  email,
  avatarUrl,
  role,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const staffRoles = [
    "super_admin",
    "admin",
    "instructor",
    "teaching_assistant",
  ];


const canManageCourses = [
  "super_admin",
  "admin",
  "instructor",
].includes(role);

const navigation = [
  ...studentNavigation,
  ...(canManageCourses
    ? [
        {
          name: "Manage Courses",
          href: "/dashboard/manage-courses",
          icon: BookOpen,
        },
      ]
    : []),
  ...(staffRoles.includes(role)
    ? [
        {
          name: "Manage Assignments",
          href: "/dashboard/manage-assignments",
          icon: ClipboardList,
        },
      ]
    : []),
];


  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CG";

  async function handleSignOut() {
    setSigningOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setSigningOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  function closeMenu() {
    setOpen(false);
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-white/10 bg-[#0b100e] px-5 lg:hidden">
        <Link href="/dashboard" className="font-bold tracking-wide text-white">
          CYBERGUARD<span className="text-emerald-400">.</span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          className="rounded-lg p-2 text-white hover:bg-white/10"
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      {open && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0b100e] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center border-b border-white/10 px-7">
          <Link
            href="/dashboard"
            className="text-xl font-extrabold tracking-wide text-white"
          >
            CYBERGUARD<span className="text-emerald-400">.</span>
            <span className="mt-1 block text-[10px] font-medium tracking-[0.25em] text-slate-500">
              TECH SCHOOL
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Learning workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/dashboard"
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    active
                      ? "bg-emerald-500/10 font-semibold text-emerald-400"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span className="flex-1">{item.name}</span>
                  {active && <ChevronRight size={16} />}
                </Link>
              );
            })}
          </nav>

          <p className="mb-4 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Account
          </p>

          <Link
            href="/dashboard/profile"
            onClick={closeMenu}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
              pathname.startsWith("/dashboard/profile")
                ? "bg-emerald-500/10 font-semibold text-emerald-400"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Settings size={19} />
            My Profile
          </Link>
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-950 text-sm font-bold text-emerald-400">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {fullName}
              </p>
              <p className="truncate text-xs text-slate-500">{email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={18} />
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}
