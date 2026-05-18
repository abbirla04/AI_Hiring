"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { recruiterSearch, type SearchResponse } from "@/lib/api";
import { clearToken } from "@/lib/auth";
import { clearAllRoleSessions } from "@/lib/roleSelection";
import Button from "@/components/ui/Button";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/recruiter/jobs", label: "Jobs" },
  { href: "/applications", label: "Applications" },
  { href: "/candidates", label: "Candidates" },
  { href: "/analytics", label: "Analytics" },
] as const;

export default function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!debounced) {
      setResults(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const data = await recruiterSearch(debounced);
        if (!cancelled) setResults(data);
      } catch {
        if (!cancelled) setResults({ jobs: [], candidates: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [debounced]);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  function logout() {
    clearToken();
    router.push("/login");
  }

  function switchRole() {
    clearAllRoleSessions();
    router.push("/auth/select-role");
  }

  const showDropdown = open && debounced.length > 0;

  function navActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex w-full flex-col gap-3 px-4 py-2 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-6">
          <Link href="/dashboard" className="shrink-0">
            <h1 className="text-base font-semibold tracking-tight text-slate-900">TalentOS</h1>
          </Link>

          <nav
            className="-mx-1 flex flex-wrap items-center gap-0.5 overflow-x-auto lg:mx-0"
            aria-label="Main"
          >
            {navItems.map((item) => {
              const active = navActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm transition-colors duration-150 ${
                    active
                      ? "bg-slate-100 font-medium text-slate-900"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-2 lg:border-t-0 lg:pt-0">
          <div ref={wrapRef} className="relative w-48 min-w-0 flex-1 sm:w-72 md:w-80 lg:flex-initial">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setOpen(true)}
              placeholder="Search jobs and candidates"
              autoComplete="off"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition duration-150 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-slate-300"
            />

            {showDropdown ? (
              <div className="absolute left-0 top-full z-30 mt-2 w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg transition duration-150">
                {loading ? (
                  <div className="px-4 py-6 text-sm text-slate-500">Searching…</div>
                ) : (
                  <div className="max-h-80 overflow-y-auto py-2">
                    <div className="px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Jobs
                    </div>
                    {results?.jobs.length ? (
                      results.jobs.map((job) => (
                        <button
                          key={job.id}
                          type="button"
                          className="w-full px-3 py-2 text-left text-sm text-slate-700 transition-colors duration-150 hover:bg-slate-50"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setOpen(false);
                            setQuery("");
                            setDebounced("");
                            router.push(`/recruiter/jobs/${job.id}`);
                          }}
                        >
                          {job.title}
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-1 text-sm text-slate-500">No matching jobs</p>
                    )}

                    <div className="mt-2 border-t border-slate-100 px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Candidates
                    </div>
                    {results?.candidates.length ? (
                      results.candidates.map((c) => (
                        <button
                          key={c.application_id}
                          type="button"
                          className="w-full px-3 py-2 text-left text-sm text-slate-700 transition-colors duration-150 hover:bg-slate-50"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setOpen(false);
                            setQuery("");
                            setDebounced("");
                            router.push(`/applications/${c.application_id}`);
                          }}
                        >
                          {c.name}
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-1 text-sm text-slate-500">No matching candidates</p>
                    )}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <Button type="button" variant="secondary" onClick={switchRole} className="shrink-0 px-3 py-1.5">
            Switch Role
          </Button>

          <Button type="button" variant="secondary" onClick={logout} className="shrink-0 px-3 py-1.5">
            Logout
          </Button>

          <div className="hidden h-9 shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 sm:flex">
            <div className="h-6 w-6 shrink-0 rounded-full bg-slate-200" />
            <div className="text-right leading-tight">
              <p className="text-xs font-medium text-slate-900">You</p>
              <p className="text-[10px] text-slate-500">Signed in</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
