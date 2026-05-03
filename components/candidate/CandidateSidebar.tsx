"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CircleArrowLeft,
  FileText,
  LayoutDashboard,
  LogOut,
  User,
  Video,
} from "lucide-react";
import { clearCandidateSession } from "@/lib/candidateAuth";
import { useRouter } from "next/navigation";
import { clearAllRoleSessions } from "@/lib/roleSelection";
import Button from "@/components/ui/Button";

const items = [
  { href: "/candidate/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/candidate/jobs", label: "Browse Jobs", icon: Briefcase },
  { href: "/candidate/applications", label: "My Applications", icon: FileText },
  { href: "/candidate/interviews", label: "AI Interviews", icon: Video },
  { href: "/candidate/profile", label: "Profile", icon: User },
] as const;

export default function CandidateSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearCandidateSession();
    router.push("/candidate/login");
  }

  function switchRole() {
    clearAllRoleSessions();
    router.push("/auth/select-role");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex w-full flex-col gap-3 px-4 py-2 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-6">
          <Link href="/candidate/dashboard" className="shrink-0">
            <h1 className="text-base font-semibold tracking-tight text-slate-900">TalentOS</h1>
          </Link>

          <nav
            className="-mx-1 flex flex-wrap items-center gap-0.5 overflow-x-auto lg:mx-0"
            aria-label="Candidate Main"
          >
            {items.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm transition-colors duration-150 ${
                    active
                      ? "bg-slate-100 font-medium text-slate-900"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-slate-800" : "text-slate-400"}`} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-2 lg:border-t-0 lg:pt-0">
          <Button
            type="button"
            variant="secondary"
            onClick={switchRole}
            className="inline-flex items-center gap-2 px-3 py-1.5"
          >
            <CircleArrowLeft className="h-4 w-4 shrink-0 text-slate-500" />
            Switch Role
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={logout}
            className="inline-flex items-center gap-2 px-3 py-1.5"
          >
            <LogOut className="h-4 w-4 shrink-0 text-slate-500" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
