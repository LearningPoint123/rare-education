import type { Metadata } from "next";
import { Suspense } from "react";
import StudentLayoutShell from "@/components/student/StudentLayoutShell";

export const instant = false;

export const metadata: Metadata = {
  title: "Student Portal | Rare Education",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#002147] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <StudentLayoutShell>{children}</StudentLayoutShell>
    </Suspense>
  );
}
