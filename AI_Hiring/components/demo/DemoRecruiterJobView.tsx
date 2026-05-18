"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  demoJobs,
  getDemoCandidatesForJob,
  getDemoJobById,
  isDemoJobId,
} from "@/lib/demoData";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import { indicatorFromPipelineStage } from "@/lib/candidateIndicator";
import type { RankedCandidate } from "@/lib/api";

function Insight({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function DemoRecruiterJobView({ jobId }: { jobId: string }) {
  const job = getDemoJobById(jobId);
  const meta = demoJobs.find((j) => j.id === jobId);
  const candidates = useMemo(() => getDemoCandidatesForJob(jobId), [jobId]);

  const stats = useMemo(() => {
    const stages = candidates.map((c) => c.stage ?? "");
    return {
      total: candidates.length,
      interviewing: stages.filter((s) => s === "Interview").length,
      shortlisted: stages.filter((s) => s === "AI Shortlisted").length,
      offers: stages.filter((s) => s === "Offer").length,
    };
  }, [candidates]);

  if (!job || !isDemoJobId(jobId)) {
    return (
      <p className="text-sm text-slate-600">Demo job not found.</p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/recruiter/jobs"
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          ← Back to jobs
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{job.title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Demo mode — interactive preview. {meta ? `${meta.applications} sample applications · AI match avg ${meta.aiMatchAvg}%` : null}
        </p>
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
        <span className="font-medium">Demo Mode:</span> Pipeline actions are disabled. Click a candidate to view their profile.
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Insight label="Candidates" value={stats.total} />
        <Insight label="Interviewing" value={stats.interviewing} />
        <Insight label="AI Shortlisted" value={stats.shortlisted} />
        <Insight label="Offers" value={stats.offers} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-medium text-slate-900">Role overview</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{job.description}</p>
        <p className="mt-4 text-sm font-medium text-slate-700">Requirements</p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{job.requirements}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-medium text-slate-900">Candidates</h2>
          <p className="mt-0.5 text-sm text-slate-500">AI match scores for this role (sample).</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-medium uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Candidate</th>
                <th className="px-5 py-3">Stage</th>
                <th className="px-5 py-3">AI score</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.map((c: RankedCandidate) => (
                <tr key={c.application_id} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-3 font-medium text-slate-900">
                    <div className="inline-flex items-center gap-2">
                      <span>{c.candidate_name}</span>
                      <CandidateStatusDot kind={indicatorFromPipelineStage(c.stage)} />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{c.stage}</td>
                  <td className="px-5 py-3 tabular-nums text-slate-900">{c.overall_score.toFixed(0)}</td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/candidates/${c.application_id.replace("demo_app_", "")}`}
                      className="font-medium text-slate-900 underline-offset-2 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
