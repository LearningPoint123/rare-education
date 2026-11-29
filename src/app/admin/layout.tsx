import type { Metadata } from "next";
import { Suspense } from "react";
import AdminLayoutShell from "@/components/admin/AdminLayoutShell";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Portal | Rare Education",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f1f5f9] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-[#002147] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminLayoutShell>{children}</AdminLayoutShell>
    </Suspense>
  );
}
