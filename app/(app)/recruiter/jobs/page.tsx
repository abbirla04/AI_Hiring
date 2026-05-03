"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Briefcase, LayoutGrid, LayoutList, Link2, Pencil, Trash2 } from "lucide-react";
import Skeleton from "@/components/Skeleton";
import { getToken } from "@/lib/auth";
import { deleteRecruiterJob, listRecruiterJobs, type RecruiterJob } from "@/lib/recruiterPlatformApi";
import { useRouter } from "next/navigation";

const VIEW_STORAGE_KEY = "talentos_recruiter_jobs_view";
type JobsViewMode = "grid" | "card";

function getJobId(job: RecruiterJob): string {
  const raw = (job as RecruiterJob & { _id?: unknown })._id;
  if (typeof raw === "string") return raw;
  if (raw && typeof raw === "object") {
    const oid = (raw as { $oid?: unknown }).$oid;
    if (typeof oid === "string") return oid;
    const asText = (raw as { toString?: () => string }).toString?.();
    if (typeof asText === "string" && asText !== "[object Object]") {
      const objectIdMatch = asText.match(/[a-f0-9]{24}/i);
      return objectIdMatch?.[0] ?? asText;
    }
  }
  return "";
}

function relativeDate(iso?: string) {
  if (!iso) return "recently";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "recently";
  const diff = Math.max(0, Date.now() - t);
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (day === 0) return "today";
  if (day === 1) return "1 day ago";
  return `${day} days ago`;
}

export default function RecruiterJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<RecruiterJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<JobsViewMode>("grid");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEW_STORAGE_KEY);
      if (stored === "grid" || stored === "card") setViewMode(stored);
    } catch {
      // ignore
    }
  }, []);

  function setView(next: JobsViewMode) {
    setViewMode(next);
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }

  async function handleDelete(jobId: string) {
    if (!jobId) {
      setError("This hiring project has an invalid id and cannot be deleted.");
      return;
    }
    const ok = window.confirm("Delete this hiring project? This action cannot be undone.");
    if (!ok) return;
    setDeletingId(jobId);
    setError(null);
    try {
      await deleteRecruiterJob(jobId);
      setJobs((prev) => prev.filter((job) => getJobId(job) !== jobId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete hiring project.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleInviteLink(jobId: string) {
    if (!jobId) {
      setError("This hiring project has an invalid id and cannot be shared.");
      return;
    }
    setError(null);
    try {
      const inviteUrl = `${window.location.origin}/apply/${encodeURIComponent(jobId)}`;
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLinkId(jobId);
      window.setTimeout(() => setCopiedLinkId((prev) => (prev === jobId ? null : prev)), 1800);
    } catch {
      setError("Could not copy invite link. Please try again.");
    }
  }

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const list = await listRecruiterJobs();
        setJobs(list);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load jobs.");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [router]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-40" />
            <Skeleton className="mt-2 h-4 w-72 max-w-full" />
          </div>
          <Skeleton className="h-10 w-28 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Hiring Projects</h1>
          <p className="mt-1 text-sm text-slate-600">Manage projects, pipeline readiness, and interview setup.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-sm" role="group" aria-label="Switch job list layout">
            <button type="button" onClick={() => setView("grid")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${viewMode === "grid" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}>
              <LayoutGrid className="h-4 w-4" strokeWidth={2} /> Grid view
            </button>
            <button type="button" onClick={() => setView("card")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${viewMode === "card" ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}>
              <LayoutList className="h-4 w-4" strokeWidth={2} /> Card view
            </button>
          </div>
          <Link href="/jobs/create" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800">
            + New Hiring Project
          </Link>
        </div>
      </div>

      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}

      {!error && jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
          No hiring projects yet. Create your first hiring project.
        </div>
      ) : null}

      {!error ? (
        viewMode === "grid" ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Task Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Resources
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Posted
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
                  {jobs.map((job) => {
                    const jobId = getJobId(job);
                    return (
                    <tr key={jobId || `${job.title}-${job.createdAt}`} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{job.title}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {(job.skillsRequired ?? []).slice(0, 3).join(", ")}
                        {(job.skillsRequired ?? []).length > 3 ? "..." : ""}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">Posted {relativeDate(job.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                          Open
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/jobs/create?edit=${encodeURIComponent(jobId)}`}
                            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={2} /> Edit Project
                          </Link>
                          <button
                            type="button"
                            disabled={!jobId}
                            onClick={() => {
                              void handleInviteLink(jobId);
                            }}
                            className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                          >
                            <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
                            {copiedLinkId === jobId ? "Copied" : "Invite Link"}
                          </button>
                          <button
                            type="button"
                            disabled={!jobId || deletingId === jobId}
                            onClick={() => {
                              void handleDelete(jobId);
                            }}
                            className="inline-flex items-center justify-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                            {deletingId === jobId ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => {
              const jobId = getJobId(job);
              return (
              <div
                key={jobId || `${job.title}-${job.createdAt}`}
                className="relative rounded-md border border-slate-200 bg-white px-5 py-6 text-center shadow-sm transition hover:shadow-md"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-sky-300 text-slate-600">
                  <Briefcase className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h2 className="mt-4 text-xl font-medium text-slate-700">{job.title}</h2>
                <p className="mt-2 text-sm text-slate-500">{job.companyName}</p>
                <p className="mt-1 text-sm text-slate-500">{job.location || "Remote"}</p>
                <p className="mt-4 text-sm font-medium text-slate-700">Posted {relativeDate(job.createdAt)}</p>
                <p className="mt-1 text-sm text-slate-500">
                  Skills: {(job.skillsRequired ?? []).slice(0, 2).join(", ")}
                  {(job.skillsRequired ?? []).length > 2 ? "..." : ""}
                </p>
                <div className="mt-4">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/jobs/create?edit=${encodeURIComponent(jobId)}`}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={2} /> Edit Project
                    </Link>
                    <button
                      type="button"
                      disabled={!jobId}
                      onClick={() => {
                        void handleInviteLink(jobId);
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                    >
                      <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
                      {copiedLinkId === jobId ? "Copied" : "Invite Link"}
                    </button>
                    <button
                      type="button"
                      disabled={!jobId || deletingId === jobId}
                      onClick={() => {
                        void handleDelete(jobId);
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                      {deletingId === jobId ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            )})}
          </div>
        )
      ) : null}
    </div>
  );
}
