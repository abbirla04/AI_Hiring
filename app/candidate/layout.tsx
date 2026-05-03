"use client";

import { usePathname } from "next/navigation";
import CandidateLayout from "@/components/candidate/CandidateLayout";

const AUTH_PATHS = new Set(["/candidate/login", "/candidate/register"]);

export default function CandidateRootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_PATHS.has(pathname);

  if (isAuthRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md">{children}</div>
      </div>
    );
  }

  return <CandidateLayout>{children}</CandidateLayout>;
}
