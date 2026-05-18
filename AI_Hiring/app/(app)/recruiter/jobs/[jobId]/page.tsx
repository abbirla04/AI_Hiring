"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import CandidateTable from "@/components/CandidateTable";
import PipelineBoard from "@/components/PipelineBoard";
import FitScoreConfigSection from "@/components/FitScoreConfigSection";
import InterviewTemplatesSection from "@/components/InterviewTemplatesSection";
import Skeleton from "@/components/Skeleton";
import {
  getJobScoreConfig,
  getPublicJobById,
  getRankedApplications,
  type Job,
  type JobScoreConfig,
  type RankedCandidate,
} from "@/lib/api";
import DemoRecruiterJobView from "@/components/demo/DemoRecruiterJobView";
import { isDemoJobId } from "@/lib/demoData";
import { getToken } from "@/lib/auth";
import {
  listRecruiterJobs,
  listRecruiterJobApplications,
  type RecruiterJobApplication,
} from "@/lib/recruiterPlatformApi";

const PIPELINE_STAGES = [
  "Applied",
  "Screening",
  "Interview",
  "Shortlisted",
  "Rejected",
  "Offer",
] as const;

type PipelineStage = (typeof PIPELINE_STAGES)[number];

function normalizeStage(raw: string | undefined): PipelineStage {
  if (!raw) return "Applied";
  // Backend stores stages lowercase ("interview"); UI uses Title Case.
  const lc = raw.toLowerCase();
  const match = PIPELINE_STAGES.find((s) => s.toLowerCase() === lc);
  return match ?? "Applied";
}

function JobInsightCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

function JobInsightCardSkeleton() {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-8 w-12" />
    </div>
  );
}

export default function RecruiterJobCandidatesPage() {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();
  const jobId = params.jobId;

  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<RankedCandidate[]>([]);
  const [scoreConfig, setScoreConfig] = useState<JobScoreConfig | null>(null);
  const [platformApps, setPlatformApps] = useState<RecruiterJobApplication[]>([]);
  const [platformAppsError, setPlatformAppsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    if (isDemoJobId(jobId)) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const jobPrimary = await getPublicJobById(jobId).catch(async () => {
          const recruiterJobs = await listRecruiterJobs();
          const fallback = recruiterJobs.find((j) => j._id === jobId);
          if (!fallback) {
            throw new Error("Hiring project not found");
          }
          return {
            id: fallback._id,
            title: fallback.title,
            description: fallback.description,
            requirements: null,
            status: "published",
            created_at: fallback.createdAt,
            updated_at: fallback.createdAt,
          } as Job;
        });

        const [rankedResult, scoreCfgResult] = await Promise.allSettled([
          getRankedApplications(jobId),
          getJobScoreConfig(jobId),
        ]);

        setJob(jobPrimary);
        setCandidates(rankedResult.status === "fulfilled" ? rankedResult.value : []);
        setScoreConfig(scoreCfgResult.status === "fulfilled" ? scoreCfgResult.value : null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load hiring project");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [jobId, router]);

  useEffect(() => {
    if (!getToken() || isDemoJobId(jobId)) return;
    let cancelled = false;

    (async () => {
      try {
        const rows = await listRecruiterJobApplications(jobId);
        if (!cancelled) {
          setPlatformApps(rows);
          setPlatformAppsError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setPlatformAppsError(e instanceof Error ? e.message : "Failed to load applicants");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [jobId]);

  const pipelineStats = useMemo(() => {
    const stages = candidates.map((c) => normalizeStage(c.stage));
    return {
      total: candidates.length,
      interviewing: stages.filter((s) => s === "Interview").length,
      shortlisted: stages.filter((s) => s === "Shortlisted").length,
      offers: stages.filter((s) => s === "Offer").length,
    };
  }, [candidates]);

  if (isDemoJobId(jobId)) {
    return <DemoRecruiterJobView jobId={jobId} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/recruiter/jobs"
            className="text-sm font-medium text-slate-600 underline-offset-2 transition-colors duration-150 hover:text-slate-900 hover:underline"
          >
            ← Back to jobs
          </Link>
          {loading ? (
            <div className="mt-2 space-y-2">
              <Skeleton className="h-8 w-64 max-w-full" />
              <Skeleton className="h-4 w-full max-w-md" />
            </div>
          ) : (
            <>
              <h1 className="mt-2 text-2xl font-semibold text-slate-900">{job?.title ?? "Job"}</h1>
              <p className="mt-1 text-sm text-slate-600">Ranked candidates for this role.</p>
            </>
          )}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      {!error ? (
        <div className="space-y-6">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <Skeleton className="h-5 w-40" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
              <Skeleton className="mt-4 h-24 w-full rounded-lg" />
            </div>
          ) : scoreConfig ? (
            <FitScoreConfigSection jobId={jobId} config={scoreConfig} onSaved={setScoreConfig} />
          ) : null}

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="mt-4 h-32 w-full rounded-xl" />
            </div>
          ) : (
            <InterviewTemplatesSection jobId={jobId} />
          )}

          {loading ? (
            <div className="grid grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <JobInsightCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-6">
              <JobInsightCard label="Candidates" value={pipelineStats.total} />
              <JobInsightCard label="Interviewing" value={pipelineStats.interviewing} />
              <JobInsightCard label="Shortlisted" value={pipelineStats.shortlisted} />
              <JobInsightCard label="Offers" value={pipelineStats.offers} />
            </div>
          )}

          <section className="space-y-4">
            <h2 className="text-lg font-medium text-slate-900">Applicants (from Candidate Portal)</h2>
            {platformAppsError ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {platformAppsError}
              </div>
            ) : null}
            {!platformAppsError && platformApps.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
                No applications yet from candidate side.
              </div>
            ) : null}
            {!platformAppsError && platformApps.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <ul className="divide-y divide-slate-100">
                  {platformApps.map((app) => {
                    const candidate =
                      typeof app.candidateId === "string"
                        ? { name: `Candidate ${app.candidateId.slice(-6)}`, email: `${app.candidateId}@local.candidate` }
                        : app.candidateId;
                    return (
                      <li key={app._id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{candidate.name ?? "Candidate"}</p>
                          <p className="text-xs text-slate-500">{candidate.email ?? "No email"}</p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700">
                          {app.status}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-medium text-slate-900">Pipeline</h2>
            <p className="text-sm text-slate-600">
              Drag candidates between stages to update their status. Use the table below for full details.
            </p>
            <PipelineBoard
              isLoading={loading}
              candidates={candidates}
              onCandidatesChange={setCandidates}
            />
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-medium text-slate-900">Candidates</h2>
            <CandidateTable isLoading={loading} candidates={candidates} />
          </section>
        </div>
      ) : null}
    </div>
  );
}
