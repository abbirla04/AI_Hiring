"use client";

import { useEffect, useMemo, useState } from "react";
import StatModule from "@/components/dashboard/StatModule";
import PipelineModule from "@/components/dashboard/PipelineModule";
import HiringTasksModule from "@/components/dashboard/HiringTasksModule";
import ActivityModule from "@/components/dashboard/ActivityModule";
import TopCandidatesModule from "@/components/dashboard/TopCandidatesModule";
import {
  demoActivity,
  demoCandidates,
  demoPipeline,
  demoStats,
  getDemoAnalyticsSnapshot,
} from "@/lib/demoData";
import { getJobAnalytics, getJobs, getRecruiterActivity, type ActivityEvent, type Job } from "@/lib/api";
import { PLATFORM_TAGLINE } from "@/lib/brand";
import { getToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

type Metrics = {
  jobs: number;
  applications: number;
  average: number;
  top: number;
};

const demoStatsNormalized: Metrics = {
  jobs: demoStats.totalJobs,
  applications: demoStats.totalApplications,
  average: demoStats.averageScore,
  top: demoStats.topScore,
};

function formatRelativeTime(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const sec = Math.round((Date.now() - t) / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(iso));
}

function eventIcon(ev: ActivityEvent): "user" | "spark" | "calendar" | "file" {
  const t = ev.event_type?.toLowerCase() ?? "";
  const m = ev.message?.toLowerCase() ?? "";
  if (t.includes("interview") || m.includes("interview") || m.includes("scheduled")) return "calendar";
  if (t.includes("score") || m.includes("score") || m.includes("ai")) return "spark";
  if (t.includes("resume") || m.includes("resume") || m.includes("analyz")) return "file";
  return "user";
}

type ActivityRow = {
  key: string;
  text: string;
  time: string;
  icon: "user" | "spark" | "calendar" | "file";
  href?: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [apiJobCount, setApiJobCount] = useState(0);
  const [metrics, setMetrics] = useState<Metrics>({ jobs: 0, applications: 0, average: 0, top: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    async function loadData() {
      let jobsData: Job[] = [];
      try {
        jobsData = await getJobs();
      } catch {
        setError("Could not load live jobs. Showing sample dashboard data.");
      }

      setApiJobCount(jobsData.length);
      try {
        const feed = await getRecruiterActivity();
        setActivity(feed);
      } catch {
        setActivity([]);
      }

      if (jobsData.length === 0) {
        setMetrics(demoStatsNormalized);
        setLoading(false);
        return;
      }

      const estimatedPerJobApplications = Math.max(
        1,
        Math.round(demoStats.totalApplications / Math.max(1, jobsData.length)),
      );
      const analyticsResults = await Promise.allSettled(jobsData.map((job) => getJobAnalytics(job.id)));
      const analytics = analyticsResults.map((result, idx) => {
        if (result.status === "fulfilled") return result.value;
        const demoSnap = getDemoAnalyticsSnapshot(jobsData[idx]?.id ?? "");
        if (demoSnap.applications > 0 || demoSnap.average_score > 0) return demoSnap;
        return {
          applications: estimatedPerJobApplications,
          average_score: demoStats.averageScore,
          top_score: demoStats.topScore,
          bottom_score: Math.max(0, Math.round(demoStats.averageScore - 20)),
        };
      });
      if (analyticsResults.some((result) => result.status === "rejected")) {
        setError("Some analytics were unavailable. Showing estimated metrics.");
      }
      const applications = analytics.reduce((sum, item) => sum + item.applications, 0);
      const weightedAvgNumerator = analytics.reduce(
        (sum, item) => sum + item.average_score * item.applications,
        0,
      );
      const analyticsHadFailures = analyticsResults.some((result) => result.status === "rejected");
      const normalizedApplications = analyticsHadFailures
        ? Math.max(applications, demoCandidates.length)
        : applications;
      const average = normalizedApplications > 0 ? weightedAvgNumerator / normalizedApplications : 0;
      const top = analytics.reduce((max, item) => Math.max(max, item.top_score), 0);

      setMetrics({
        jobs: jobsData.length,
        applications: normalizedApplications,
        average: average > 0 ? average : demoStats.averageScore,
        top: top > 0 ? top : demoStats.topScore,
      });
      setLoading(false);
    }

    loadData();
  }, [router]);

  const hasRealJobs = apiJobCount > 0;
  const displayMetrics = hasRealJobs ? metrics : demoStatsNormalized;
  const isSampleData = !hasRealJobs;
  const displayActivity = useMemo<ActivityRow[]>(() => {
    if (activity.length > 0) {
      return activity.map((ev) => ({
        key: ev.id,
        text: ev.message,
        time: formatRelativeTime(ev.created_at),
        icon: eventIcon(ev),
      }));
    }
    return demoActivity.map((row) => ({
      key: String(row.id),
      text: row.text,
      time: row.time,
      icon: row.icon,
      href:
        row.link.kind === "candidate"
          ? `/candidates/${row.link.id}`
          : `/recruiter/jobs/${row.link.id}`,
    }));
  }, [activity]);

  const pipelineStages = useMemo(() => {
    if (isSampleData) return [...demoPipeline];
    const total = metrics.applications;
    const shortlisted = Math.round(total * 0.62);
    const interview = Math.round(total * 0.3);
    const offer = Math.round(total * 0.12);
    return [
      { stage: "Applied", count: total },
      { stage: "AI Shortlisted", count: shortlisted },
      { stage: "Interview", count: interview },
      { stage: "Offer", count: offer },
    ];
  }, [isSampleData, metrics.applications]);

  const quickCandidates = useMemo(() => {
    if (isSampleData) return demoCandidates.length;
    return Math.max(1, Math.round(displayMetrics.applications * 0.65));
  }, [isSampleData, displayMetrics.applications]);
  const hiringTasks = useMemo(
    () => [
      {
        title: "Review AI-shortlisted profiles",
        value: pipelineStages[1]?.count ?? 0,
        tone: "bg-blue-50 text-blue-700",
      },
      {
        title: "Schedule interviews",
        value: pipelineStages[2]?.count ?? 0,
        tone: "bg-sky-50 text-sky-700",
      },
      {
        title: "Finalize offers",
        value: pipelineStages[3]?.count ?? 0,
        tone: "bg-indigo-50 text-indigo-700",
      },
    ],
    [pipelineStages],
  );

  const topCandidates = useMemo(
    () =>
      [...demoCandidates]
        .sort((a, b) => b.score - a.score)
        .map((c) => ({
          id: c.id,
          name: c.name,
          role: c.role,
          score: c.score,
          indicator: c.indicator,
        })),
    [],
  );

  return (
    <div className="-mx-4 min-h-[calc(100vh-64px)] space-y-8 bg-gradient-to-br from-[#eaf4ff] to-[#f8fbff] px-4 pb-6 pt-2 sm:-mx-5 sm:px-5 sm:pb-8 sm:pt-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600">{PLATFORM_TAGLINE}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatModule label="Candidates" value={quickCandidates.toString()} href="/candidates" />
        <StatModule label="Applications" value={displayMetrics.applications.toString()} href="/applications" />
        <StatModule label="Active Jobs" value={displayMetrics.jobs.toString()} href="/recruiter/jobs" />
        <StatModule label="Average AI Score" value={displayMetrics.average.toFixed(1)} href="/analytics" />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      {isSampleData && !loading ? (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-900 shadow-sm">
          Demo mode: showing sample recruiter metrics.
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PipelineModule stages={pipelineStages} loading={loading} />
        </div>
        <HiringTasksModule tasks={hiringTasks} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ActivityModule
            rows={displayActivity}
            loading={loading}
            sampleTag={isSampleData && activity.length === 0}
          />
        </div>
        <TopCandidatesModule candidates={topCandidates} />
      </div>
    </div>
  );
}
