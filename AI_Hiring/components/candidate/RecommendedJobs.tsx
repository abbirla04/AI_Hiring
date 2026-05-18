"use client";

import { useMemo, useState } from "react";
import { computeMatchPercent } from "@/lib/candidateMatch";
import type { Job } from "@/lib/candidateTypes";

type RecommendedJobsProps = {
  jobs: Job[];
  candidateSkills: string[];
  appliedJobIds: Set<string>;
  onApply: (jobId: string) => Promise<void>;
};

export default function RecommendedJobs({
  jobs,
  candidateSkills,
  appliedJobIds,
  onApply,
}: RecommendedJobsProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const ranked = useMemo(() => {
    return [...jobs]
      .map((job) => ({
        job,
        score: computeMatchPercent(candidateSkills, job),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [jobs, candidateSkills]);

  async function handleApply(jobId: string) {
    setMsg(null);
    setBusyId(jobId);
    try {
      await onApply(jobId);
      setMsg("Application sent.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not apply.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Recommended Jobs For You</h2>
          <p className="mt-1 text-sm text-slate-500">Based on your skills and AI fit signals.</p>
        </div>
        {msg ? <p className="text-sm text-slate-800">{msg}</p> : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:col-span-2">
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
                    AI Match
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
                {ranked.map(({ job, score }) => {
                  const id = job._id;
                  const applied = appliedJobIds.has(id);
                  return (
                    <tr key={id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{job.title}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{job.company}</td>
                      <td className="px-4 py-3 text-sm font-semibold tabular-nums text-slate-800">{score}%</td>
                      <td className="px-4 py-3">
                        <span className={`rounded px-2 py-1 text-xs font-medium ${applied ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                          {applied ? "Applied" : "Recommended"}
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
      </div>

      {ranked.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white/80 px-4 py-8 text-center text-sm text-slate-500">
          No jobs available yet. Check back soon.
        </p>
      ) : null}
    </section>
  );
}
