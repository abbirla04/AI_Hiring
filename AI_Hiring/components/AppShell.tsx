"use client";

import { usePathname } from "next/navigation";
import Topbar from "@/components/Topbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isCandidatePortal =
    pathname.startsWith("/jobs") || pathname.startsWith("/apply");

  if (isCandidatePortal) {
    return <main className="min-h-screen bg-slate-50 p-6 md:p-8">{children}</main>;
  }

  return (
    <div className="flex min-h-screen min-w-0 flex-col bg-slate-50">
      <Topbar />
      <main className="flex-1">
        <div className="w-full space-y-5 px-4 pb-6 pt-2 sm:px-5">{children}</div>
      </main>
    </div>
  );
}
