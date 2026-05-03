"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Briefcase, LayoutGrid, LayoutList, Monitor } from "lucide-react";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import { getDemoApplicationsRows } from "@/lib/demoData";
import type { CandidateIndicatorKind } from "@/lib/candidateIndicator";
import { getToken } from "@/lib/auth";

const VIEW_STORAGE_KEY = "talentos_applications_view";

type ApplicationsViewMode = "grid" | "card";

type ApplicationRow = {
  id: string;
  candidateId: string;
  candidateName: string;
  role: string;
  stage: string;
  score: number;
  indicator: CandidateIndicatorKind;
};

function stagePillTone(stage: string): string {
  const value = stage.toLowerCase();
  if (value.includes("offer") || value.includes("hired")) return "bg-emerald-100 text-emerald-700";
  if (value.includes("interview")) return "bg-amber-100 text-amber-700";
  if (value.includes("screen")) return "bg-blue-100 text-blue-700";
  if (value.includes("reject")) return "bg-rose-100 text-rose-700";
  return "bg-slate-100 text-slate-700";
}

export default function ApplicationsPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<ApplicationsViewMode>("grid");

  const rows = useMemo((): ApplicationRow[] => getDemoApplicationsRows(), []);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setMounted(true);
  }, [router]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEW_STORAGE_KEY);
      if (stored === "grid" || stored === "card") setViewMode(stored);
    } catch {
      // ignore
    }
  }, []);

  function setView(next: ApplicationsViewMode) {
    setViewMode(next);
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }

  if (!mounted) {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Applications</h1>
          <p className="mt-1 text-sm text-slate-600">All applicants across your open roles (demo preview).</p>
        </div>
        <div
          className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-sm"
          role="group"
          aria-label="Switch application list layout"
        >
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
              viewMode === "grid" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
            aria-pressed={viewMode === "grid"}
            title="Grid view"
          >
            <LayoutGrid className="h-4 w-4" strokeWidth={2} aria-hidden />
            Grid view
          </button>
          <button
            type="button"
            onClick={() => setView("card")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
              viewMode === "card" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
            aria-pressed={viewMode === "card"}
            title="Card view"
          >
            <LayoutList className="h-4 w-4" strokeWidth={2} aria-hidden />
            Card view
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
        Demo Mode: showing sample applications. Real submissions will appear here once candidates apply.
      </div>

      {viewMode === "grid" ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Task Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Candidate
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    AI Score
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">{r.role}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      <div className="flex items-center gap-2">
                        <span>{r.candidateName}</span>
                        <CandidateStatusDot kind={r.indicator} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold tabular-nums text-slate-800">{r.score}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-medium ${stagePillTone(r.stage)}`}>
                        {r.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/candidates/${r.candidateId}`}
                        className="inline-flex items-center rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => (
            <Link
              key={r.id}
              href={`/candidates/${r.candidateId}`}
              className="group relative rounded-md border border-slate-200 bg-white px-5 py-6 text-center shadow-sm transition hover:shadow-md"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-300 text-slate-600">
                <Briefcase className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <p className="mt-4 text-xl font-medium text-slate-700">{r.role}</p>
              <div className="mt-3 flex items-center justify-center gap-4 text-slate-500">
                <span className="inline-flex items-center gap-1 text-sm">
                  <Monitor className="h-4 w-4" /> {r.score}
                </span>
                <span className="inline-flex items-center gap-1 text-sm text-emerald-600">{r.stage}</span>
              </div>
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <span>Candidate: {r.candidateName}</span>
                <CandidateStatusDot kind={r.indicator} />
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Status: <span className="capitalize">{r.indicator.replace("_", " ")}</span>
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
