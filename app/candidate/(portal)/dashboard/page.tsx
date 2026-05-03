"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import RecommendedJobs from "@/components/candidate/RecommendedJobs";
import StatsCards, { type DashboardStats } from "@/components/candidate/StatsCards";
import {
  fetchCandidateProfile,
  uploadCandidateResume,
} from "@/lib/candidateApi";
import type { CandidateProfile, Job } from "@/lib/candidateTypes";
import { getCandidateId, getCandidateToken } from "@/lib/candidateAuth";
import {
  applyToPlatformJob,
  fetchPlatformApplications,
  fetchPlatformJobs,
  type PlatformApplication,
} from "@/lib/platformApi";
import {
  DEMO_CANDIDATE_PROFILE,
  DEMO_PLATFORM_APPLICATIONS,
  DEMO_PLATFORM_JOBS,
  DEMO_PLATFORM_STATS,
  mapPlatformJobToCandidateJob,
} from "@/lib/demoCandidateData";
import { useRouter } from "next/navigation";

export default function CandidateDashboardPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<PlatformApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadHint, setUploadHint] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [appStats, setAppStats] = useState({ applied: 0, interviews: 0, offers: 0 });

  const load = useCallback(async () => {
    const token = getCandidateToken();
    const id = getCandidateId();
    if (!token || !id) {
      setError("Demo mode: showing sample candidate dashboard.");
      setProfile(DEMO_CANDIDATE_PROFILE);
      setJobs(DEMO_PLATFORM_JOBS.map(mapPlatformJobToCandidateJob));
      setApplications(DEMO_PLATFORM_APPLICATIONS);
      setAppStats(DEMO_PLATFORM_STATS);
      setLoading(false);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const [p, platformJobs, appRes] = await Promise.all([
        fetchCandidateProfile(token, id),
        fetchPlatformJobs(),
        fetchPlatformApplications(id),
      ]);
      setProfile(p ?? DEMO_CANDIDATE_PROFILE);
      const liveJobs = platformJobs.map(mapPlatformJobToCandidateJob);
      const useDemo = liveJobs.length === 0;
      setJobs(useDemo ? DEMO_PLATFORM_JOBS.map(mapPlatformJobToCandidateJob) : liveJobs);
      setApplications(useDemo ? DEMO_PLATFORM_APPLICATIONS : appRes.applications);
      setAppStats(useDemo ? DEMO_PLATFORM_STATS : appRes.stats);
    } catch (e) {
      setError(e instanceof Error ? `${e.message}. Showing demo data.` : "Failed to load dashboard. Showing demo data.");
      setProfile(DEMO_CANDIDATE_PROFILE);
      setJobs(DEMO_PLATFORM_JOBS.map(mapPlatformJobToCandidateJob));
      setApplications(DEMO_PLATFORM_APPLICATIONS);
      setAppStats(DEMO_PLATFORM_STATS);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const appliedIds = useMemo(() => {
    return new Set(applications.map((a) => (typeof a.jobId === "string" ? a.jobId : a.jobId._id)));
  }, [applications]);

  const stats: DashboardStats = useMemo(() => {
    const resumeScore = profile?.aiResumeScore ?? null;
    return {
      applied: appStats.applied,
      interviews: appStats.interviews,
      offers: appStats.offers,
      resumeScore,
    };
  }, [appStats.applied, appStats.interviews, appStats.offers, profile]);

  async function handleApply(jobId: string) {
    const id = getCandidateId();
    if (!id) throw new Error("Missing session");
    await applyToPlatformJob(id, jobId, profile?.name, profile?.email);
    const appRes = await fetchPlatformApplications(id);
    setApplications(appRes.applications);
    setAppStats(appRes.stats);
  }

  function onUploadClick() {
    fileRef.current?.click();
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;

    const token = getCandidateToken();
    if (!token) {
      router.replace("/candidate/login");
      return;
    }

    try {
      setUploading(true);
      setError(null);
      setUploadHint(null);
      const { resumeUrl } = await uploadCandidateResume(token, f);
      setUploadHint(`Resume uploaded successfully: ${resumeUrl}`);
      const id = getCandidateId();
      if (id) {
        const refreshed = await fetchCandidateProfile(token, id);
        setProfile(refreshed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload resume");
    } finally {
      setUploading(false);
    }
  }

  if (loading && !profile) {
    return <p className="text-sm text-slate-500">Loading your dashboard…</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Hello {profile?.name ?? "there"} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-600">Let AI help you find the best opportunities.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept=".pdf,.docx" className="hidden" onChange={onFileChange} />
          <button
            type="button"
            onClick={onUploadClick}
            disabled={uploading}
            className="inline-flex items-center justify-center rounded-xl bg-slate-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload Resume"}
          </button>
        </div>
      </header>

      {uploadHint ? (
        <div className="rounded-xl border border-slate-100 bg-slate-50/90 px-4 py-3 text-sm text-slate-900">{uploadHint}</div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      ) : null}

      <StatsCards stats={stats} />

      <RecommendedJobs
        jobs={jobs}
        candidateSkills={profile?.skills ?? []}
        appliedJobIds={appliedIds}
        onApply={handleApply}
      />
    </div>
  );
}
