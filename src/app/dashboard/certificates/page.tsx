import CertificateDownloadButton from "@/components/dashboard/certificate-download-button";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

import { requireAuthenticatedUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export default async function CertificatesPage() {
  const user = await requireAuthenticatedUser();
  const supabase = await createClient();
  const { data: profile } = await supabase
  .from("profiles")
  .select("full_name")
  .eq("id", user.id)
  .single();

  const { data: certificates, error } = await supabase
    .from("certificates")
    .select(`
      id,
      certificate_number,
      verification_code,
      issued_at,
      courses (
        title,
        category,
        level
      )
    `)
    .eq("student_id", user.id)
    .order("issued_at", { ascending: false });

  if (error) {
    console.error("Certificate retrieval failed:", error);
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold tracking-[0.25em] text-emerald-400">
          ACHIEVEMENTS
        </p>

        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          My Certificates
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          View and manage certificates earned through your learning
          journey at CyberGuard Tech School.
        </p>
      </header>

      {error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <p className="text-sm text-red-400">
            Unable to load your certificates. Please try again later.
          </p>
        </div>
      ) : !certificates || certificates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0b100e] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <Award size={32} />
          </div>

          <h2 className="mt-6 text-xl font-bold text-white">
            No certificates yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-400">
            Complete all lessons in an enrolled course to earn your
            CyberGuard certificate.
          </p>

          <Link
            href="/dashboard/courses"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
          >
            <BookOpen size={17} />
            Explore My Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {certificates.map((certificate) => {
            const course = certificate.courses[0];

            return (
              <article
                key={certificate.id}
                className="rounded-2xl border border-white/10 bg-[#0b100e] p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                    <Award size={25} />
                  </div>

                  <span className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400">
                    <ShieldCheck size={15} />
                    Issued
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-bold text-white">
                  {course?.title ?? "Completed Course"}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {course?.category ?? "Cybersecurity Training"}
                </p>

                <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      Certificate number
                    </p>
                    <p className="mt-1 break-all text-sm font-semibold text-emerald-400">
                      {certificate.certificate_number}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Verification code
                    </p>
                    <p className="mt-1 break-all text-sm text-white">
                      {certificate.verification_code}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <CalendarDays size={16} className="text-emerald-400" />
                    Issued{" "}
                    {new Date(certificate.issued_at).toLocaleDateString(
                      "en-GB",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </div>
                  <Link
                    href={`/verify/${certificate.verification_code}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
>
                    <ShieldCheck size={17} />
                    Verify Certificate
                  </Link>
                  <CertificateDownloadButton
                    studentName={profile?.full_name ?? "CyberGuard Student"}
                    courseTitle={course?.title ?? "Completed Course"}
                    certificateNumber={certificate.certificate_number}
                    verificationCode={certificate.verification_code}
                    issuedAt={certificate.issued_at}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
