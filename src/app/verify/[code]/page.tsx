
import Link from "next/link";
import {
  Award,
  CalendarDays,
  CheckCircle2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const validCodeFormat =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      code
    );

  let certificate = null;
  let verificationError = false;

  if (validCodeFormat) {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc("verify_certificate", {
      p_verification_code: code,
    });

    if (error) {
      console.error("Certificate verification failed:", error);
      verificationError = true;
    } else {
      certificate = data?.[0] ?? null;
    }
  }

  const isValid = Boolean(certificate);

  return (
    <main className="min-h-screen bg-[#070b09] px-5 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <header className="mb-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
            <ShieldCheck size={34} />
          </div>

          <h1 className="mt-5 text-3xl font-bold">
            Certificate Verification
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            CyberGuard Tech School — Learn. Practice. Defend.
          </p>
        </header>

        {verificationError ? (
          <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-8 text-center">
            <ShieldCheck className="mx-auto text-yellow-400" size={40} />
            <h2 className="mt-4 text-xl font-bold">
              Verification temporarily unavailable
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              We couldn't verify this certificate right now. Please try again later.
            </p>
          </section>
        ) : isValid ? (
          <section className="rounded-2xl border border-emerald-500/30 bg-[#0b100e] p-6 sm:p-9">
            <div className="text-center">
              <CheckCircle2
                className="mx-auto text-emerald-400"
                size={48}
              />

              <p className="mt-4 text-xs font-bold tracking-[0.2em] text-emerald-400">
                VERIFIED CERTIFICATE
              </p>

              <h2 className="mt-3 text-2xl font-bold">
                This certificate is valid
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                This certificate was officially issued by CyberGuard Tech School.
              </p>
            </div>

            <div className="mt-8 space-y-5 border-t border-white/10 pt-7">
              <div>
                <p className="text-xs text-slate-500">Student name</p>
                <p className="mt-1 text-lg font-semibold">
                  {certificate.student_name}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Course completed</p>
                <p className="mt-1 font-semibold">
                  {certificate.course_title}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Certificate number
                </p>
                <p className="mt-1 break-all font-semibold text-emerald-400">
                  {certificate.certificate_number}
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-400">
                <CalendarDays size={17} className="text-emerald-400" />
                Issued on{" "}
                {new Date(certificate.issued_at).toLocaleDateString(
                  "en-GB",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-red-500/20 bg-[#0b100e] p-8 text-center">
            <XCircle className="mx-auto text-red-400" size={45} />

            <h2 className="mt-4 text-xl font-bold">
              Certificate not found
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              We couldn't find a certificate matching this verification code.
              Please check the code and try again.
            </p>
          </section>
        )}

        <footer className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
          >
            CyberGuard Tech School
          </Link>
          <p className="mt-2 text-xs text-slate-600">
            Learn. Practice. Defend.
          </p>
        </footer>
      </div>
    </main>
  );
}
