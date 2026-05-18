"use client";

import { useEffect, useMemo, useState } from "react";
import AnalyticsChart from "@/components/AnalyticsChart";
import AnalyticsPipelineChart from "@/components/AnalyticsPipelineChart";
import {
  demoApplicationsTrend,
  demoCandidates,
  getDemoAnalyticsSnapshot,
  getDemoCandidatesForJob,
  demoJobsAsJobList,
  demoPipeline,
  demoScoreDistribution,
  demoStats,
} from "@/lib/demoData";
import { getJobAnalytics, getJobs, getRankedApplications, type Job } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function ApplicationsTrendChart({
  data,
}: {
  data: typeof demoApplicationsTrend;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="week" tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis tick={{ fill: "#64748B", fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="applications" fill="#334155" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function AnalyticsPage() {
  const router = useRouter();
  const [apiJobs, setApiJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [stats, setStats] = useState({ applications: 0, average_score: 0, top_score: 0, bottom_score: 0 });
  const [chartData, setChartData] = useState<Array<{ name: string; score: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isDemo = apiJobs.length === 0;
  const jobsForSelect = useMemo(() => (isDemo ? demoJobsAsJobList() : apiJobs), [isDemo, apiJobs]);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    async function init() {
      try {
        const jobsData = await getJobs();
        setApiJobs(jobsData);
        const list = jobsData.length > 0 ? jobsData : demoJobsAsJobList();
        if (list.length > 0) {
          setSelectedJobId(list[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [router]);

  useEffect(() => {
    if (!selectedJobId) return;

    if (isDemo) {
      setStats({
        applications: demoStats.totalApplications,
        average_score: demoStats.averageScore,
        top_score: demoStats.topScore,
        bottom_score: 52,
      });
      setChartData(
        demoScoreDistribution.map((b) => ({
          name: b.range,
          score: b.count,
        })),
      );
      return;
    }

    async function loadAnalytics() {
      try {
        const [analytics, ranked] = await Promise.all([
          getJobAnalytics(selectedJobId),
          getRankedApplications(selectedJobId),
        ]);
        const hasUsableLiveData = analytics.applications > 0 || ranked.length > 0;
        if (hasUsableLiveData) {
          setStats(analytics);
          setChartData(
            ranked.map((candidate, index) => ({
              name: `Candidate ${index + 1}`,
              score: candidate.overall_score,
            })),
          );
          return;
        }

        const fallbackStats = getDemoAnalyticsSnapshot(selectedJobId);
        const fallbackCandidates = getDemoCandidatesForJob(selectedJobId);
        const fallbackBottom = fallbackCandidates.reduce(
          (min, c) => Math.min(min, c.overall_score),
          Number.POSITIVE_INFINITY,
        );
        setStats({
          applications: Math.max(fallbackStats.applications, demoCandidates.length),
          average_score: fallbackStats.average_score || demoStats.averageScore,
          top_score:
            fallbackCandidates.reduce((max, c) => Math.max(max, c.overall_score), 0) || demoStats.topScore,
          bottom_score: Number.isFinite(fallbackBottom) ? fallbackBottom : Math.max(50, demoStats.averageScore - 15),
        });
        setChartData(
          fallbackCandidates.map((candidate, index) => ({
            name: candidate.candidate_name || `Candidate ${index + 1}`,
            score: candidate.overall_score,
          })),
        );
        setError("Live analytics are empty for this role. Showing sample analytics.");
      } catch (err) {
        const fallbackStats = getDemoAnalyticsSnapshot(selectedJobId);
        const fallbackCandidates = getDemoCandidatesForJob(selectedJobId);
        const fallbackBottom = fallbackCandidates.reduce(
          (min, c) => Math.min(min, c.overall_score),
          Number.POSITIVE_INFINITY,
        );
        setStats({
          applications: Math.max(fallbackStats.applications, demoCandidates.length),
          average_score: fallbackStats.average_score || demoStats.averageScore,
          top_score:
            fallbackCandidates.reduce((max, c) => Math.max(max, c.overall_score), 0) || demoStats.topScore,
          bottom_score: Number.isFinite(fallbackBottom) ? fallbackBottom : Math.max(50, demoStats.averageScore - 15),
        });
        setChartData(
          fallbackCandidates.map((candidate, index) => ({
            name: candidate.candidate_name || `Candidate ${index + 1}`,
            score: candidate.overall_score,
          })),
        );
        setError(
          err instanceof Error
            ? `${err.message}. Showing sample analytics instead.`
            : "Failed to load analytics. Showing sample analytics instead.",
        );
      }
    }

    loadAnalytics();
  }, [selectedJobId, isDemo]);

  const summary = useMemo(
    () => [
      { label: "Applications", value: stats.applications.toString() },
      { label: "Average Score", value: stats.average_score.toFixed(2) },
      { label: "Top Score", value: stats.top_score.toFixed(2) },
      { label: "Bottom Score", value: stats.bottom_score.toFixed(2) },
    ],
    [stats],
  );

  const scoreDistributionForDemo = useMemo(
    () => demoCandidates.map((c) => ({ name: c.name.split(" ")[0] ?? c.name, score: c.score })),
    [],
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-600">Compare score quality and applicant volume by job.</p>
      </div>

      {isDemo ? (
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 shadow-sm">
          <span className="font-medium">Demo Mode:</span> You are viewing sample data. Create your first job to start
          real hiring.
        </div>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <label className="mb-2 block text-sm font-medium text-slate-600">Select Job</label>
        <select
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
          className="w-full max-w-md rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition duration-150 focus:border-slate-400 focus:bg-white focus:ring-1 focus:ring-slate-200"
        >
          {jobsForSelect.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      {isDemo ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-base font-medium text-slate-900">Applications trend</h3>
            <ApplicationsTrendChart data={demoApplicationsTrend} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <AnalyticsPipelineChart data={[...demoPipeline]} />
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-base font-medium text-slate-900">AI score distribution</h3>
              <AnalyticsChart data={chartData} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-base font-medium text-slate-900">Candidate scores (sample)</h3>
            <AnalyticsChart data={scoreDistributionForDemo} />
          </div>
        </div>
      ) : (
        <AnalyticsChart data={chartData} />
      )}
    </div>
  );
}
