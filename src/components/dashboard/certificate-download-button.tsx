
"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import { Download } from "lucide-react";

type CertificateDownloadButtonProps = {
  studentName: string;
  courseTitle: string;
  certificateNumber: string;
  verificationCode: string;
  issuedAt: string;
};

export default function CertificateDownloadButton({
  studentName,
  courseTitle,
  certificateNumber,
  verificationCode,
  issuedAt,
}: CertificateDownloadButtonProps) {
  const [generating, setGenerating] = useState(false);

  function downloadCertificate() {
    if (generating) return;

    setGenerating(true);

    try {
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const width = 297;
      const height = 210;
      const verificationUrl =
        `${window.location.origin}/verify/${verificationCode}`;

      // Background
      pdf.setFillColor(7, 15, 11);
      pdf.rect(0, 0, width, height, "F");

      // Outer border
      pdf.setDrawColor(16, 185, 129);
      pdf.setLineWidth(1.5);
      pdf.rect(8, 8, width - 16, height - 16);

      // Inner border
      pdf.setDrawColor(52, 211, 153);
      pdf.setLineWidth(0.4);
      pdf.rect(12, 12, width - 24, height - 24);

      // School branding
      pdf.setTextColor(52, 211, 153);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("CYBERGUARD TECH SCHOOL", width / 2, 32, {
        align: "center",
      });

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(180, 190, 184);
      pdf.text("LEARN. PRACTICE. DEFEND.", width / 2, 39, {
        align: "center",
      });

      // Certificate heading
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("times", "bold");
      pdf.setFontSize(30);
      pdf.text("CERTIFICATE OF COMPLETION", width / 2, 61, {
        align: "center",
      });

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.setTextColor(190, 200, 194);
      pdf.text("This certificate is proudly presented to", width / 2, 76, {
        align: "center",
      });

      // Student name
      pdf.setFont("times", "bold");
      pdf.setFontSize(25);
      pdf.setTextColor(52, 211, 153);

      const nameLines = pdf.splitTextToSize(studentName, 230);
      pdf.text(nameLines, width / 2, 94, {
        align: "center",
      });

      // Completion text
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(11);
      pdf.setTextColor(220, 225, 221);

      const courseText = `For successfully completing the course: ${courseTitle}`;
      const courseLines = pdf.splitTextToSize(courseText, 240);

      pdf.text(courseLines, width / 2, 116, {
        align: "center",
      });

      // Certificate details
      pdf.setFontSize(9);
      pdf.setTextColor(170, 185, 176);

      pdf.text(
        `Certificate Number: ${certificateNumber}`,
        24,
        157
      );

      pdf.text(
        `Date Issued: ${new Date(issuedAt).toLocaleDateString("en-GB")}`,
        24,
        165
      );

      // Verification information
      pdf.setTextColor(52, 211, 153);
      pdf.text("Verify this certificate:", 24, 180);

      pdf.setFontSize(8);
      pdf.setTextColor(210, 220, 214);

      const urlLines = pdf.splitTextToSize(verificationUrl, 190);
      pdf.text(urlLines, 24, 186);

      // Official seal
      pdf.setDrawColor(52, 211, 153);
      pdf.setLineWidth(1);
      pdf.circle(252, 164, 17);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.setTextColor(52, 211, 153);
      pdf.text("CGTS", 252, 162, { align: "center" });
      pdf.setFontSize(6);
      pdf.text("VERIFIED", 252, 168, { align: "center" });

      pdf.save(
        `CyberGuard-Certificate-${certificateNumber}.pdf`
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      type="button"
      onClick={downloadCertificate}
      disabled={generating}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60"
    >
      <Download size={17} />
      {generating ? "Generating..." : "Download Certificate PDF"}
    </button>
  );
}
