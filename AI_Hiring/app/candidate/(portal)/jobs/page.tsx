"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Job } from "@/lib/candidateTypes";
import {
  getCandidateEmail,
  getCandidateId,
  getCandidateName,
  getCandidateToken,
} from "@/lib/candidateAuth";
import {
  applyToPlatformJob,
  fetchPlatformApplications,
  fetchPlatformJobs,
  type PlatformApplication,
} from "@/lib/platformApi";
import {
  DEMO_PLATFORM_APPLICATIONS,
  DEMO_PLATFORM_JOBS,
  mapPlatformJobToCandidateJob,
} from "@/lib/demoCandidateData";

export default function CandidateJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<PlatformApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const appliedIds = useMemo(() => {
    return new Set(applications.map((a) => (typeof a.jobId === "string" ? a.jobId : a.jobId._id)));
  }, [applications]);

  const load = useCallback(async () => {
    const token = getCandidateToken();
    const id = getCandidateId();
    if (!token || !id) {
      setError("Demo mode: showing sample jobs.");
      setJobs(DEMO_PLATFORM_JOBS.map(mapPlatformJobToCandidateJob));
      setApplications(DEMO_PLATFORM_APPLICATIONS);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [platformJobs, appsRes] = await Promise.all([
        fetchPlatformJobs(),
        fetchPlatformApplications(id),
      ]);
      const liveJobs = platformJobs.map(mapPlatformJobToCandidateJob);
      const useDemo = liveJobs.length === 0;
      setJobs(useDemo ? DEMO_PLATFORM_JOBS.map(mapPlatformJobToCandidateJob) : liveJobs);
      setApplications(useDemo ? DEMO_PLATFORM_APPLICATIONS : appsRes.applications);
    } catch (e) {
      setError(e instanceof Error ? `${e.message}. Showing demo jobs.` : "Failed to load jobs. Showing demo jobs.");
      setJobs(DEMO_PLATFORM_JOBS.map(mapPlatformJobToCandidateJob));
      setApplications(DEMO_PLATFORM_APPLICATIONS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleApply(jobId: string) {
    setMsg(null);
    const id = getCandidateId();
    const name = getCandidateName() ?? undefined;
    const email = getCandidateEmail() ?? undefined;
    if (!id) return;
    setBusyId(jobId);
    try {
      await applyToPlatformJob(id, jobId, name, email);
      setMsg("Application submitted.");
      const appRes = await fetchPlatformApplications(id);
      setApplications(appRes.applications);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not apply.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Browse Jobs</h1>
        <p className="mt-1 text-sm text-slate-600">Open roles from companies hiring through TalentOS.</p>
      </div>

      {msg ? (
        <div className="rounded-xl border border-slate-100 bg-slate-50/90 px-4 py-3 text-sm text-slate-900">{msg}</div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      ) : null}

      {loading ? <p className="text-sm text-slate-500">Loading jobs…</p> : null}

      {!loading ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Task Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Company
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Skills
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
                  const id = job._id;
                  const applied = appliedIds.has(id);
                  return (
                    <tr key={id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{job.title}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{job.company}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {job.skillsRequired.slice(0, 3).join(", ")}
                        {job.skillsRequired.length > 3 ? "..." : ""}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-1 text-xs font-medium ${
                            applied ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {applied ? "Applied" : "Open"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={applied || busyId === id}
                          onClick={() => {
                            if (!applied) void handleApply(id);
                          }}
                          className="inline-flex items-center rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          {applied ? "Applied" : busyId === id ? "Applying..." : "Apply"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {!loading && jobs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white/80 px-4 py-10 text-center text-sm text-slate-500">
          No jobs published yet.
        </p>
      ) : null}
    </div>
  );
}
