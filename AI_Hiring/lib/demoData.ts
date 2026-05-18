/**
 * Demo Mode — mock data when the API returns empty results.
 * Keep in sync with UI fallbacks; IDs use `job_*` / `cand_*` prefixes.
 */

import type { Job } from "@/lib/api";
import type { RankedCandidate } from "@/lib/api";
export const demoJobs = [
  {
    id: "job_1",
    title: "Frontend Developer",
    location: "Remote",
    type: "Full-time",
    applications: 42,
    aiMatchAvg: 78,
    createdAt: "2 days ago",
  },
  {
    id: "job_2",
    title: "Backend Engineer",
    location: "Bangalore",
    type: "Full-time",
    applications: 35,
    aiMatchAvg: 81,
    createdAt: "3 days ago",
  },
  {
    id: "job_3",
    title: "Data Scientist",
    location: "Delhi",
    type: "Full-time",
    applications: 25,
    aiMatchAvg: 74,
    createdAt: "1 week ago",
  },
  {
    id: "job_4",
    title: "Product Manager",
    location: "Mumbai",
    type: "Full-time",
    applications: 19,
    aiMatchAvg: 69,
    createdAt: "5 days ago",
  },
] as const;

export const demoCandidates = [
  {
    id: "cand_1",
    name: "Rahul Sharma",
    score: 91,
    stage: "AI Shortlisted",
    role: "Frontend Developer",
    /** UI indicator: active | non_active | fulfilled */
    indicator: "active" as const,
  },
  {
    id: "cand_2",
    name: "Priya Singh",
    score: 88,
    stage: "Interview",
    role: "Backend Engineer",
    indicator: "fulfilled" as const,
  },
  {
    id: "cand_3",
    name: "John Patel",
    score: 82,
    stage: "Applied",
    role: "Data Scientist",
    indicator: "non_active" as const,
  },
  {
    id: "cand_4",
    name: "Ananya Rao",
    score: 79,
    stage: "Applied",
    role: "Frontend Developer",
    indicator: "active" as const,
  },
] as const;

export type DemoCandidate = (typeof demoCandidates)[number];

export const demoStats = {
  totalJobs: 4,
  totalApplications: 4,
  averageScore: 85.0,
  topScore: 91.0,
} as const;

export const demoPipeline = [
  { stage: "Applied", count: 2 },
  { stage: "AI Shortlisted", count: 1 },
  { stage: "Interview", count: 1 },
  { stage: "Offer", count: 0 },
] as const;

export type DemoActivityIcon = "user" | "spark" | "calendar" | "file";

export const demoActivity = [
  {
    id: 1,
    text: "John Patel applied for Frontend Developer",
    time: "5 min ago",
    icon: "user" as DemoActivityIcon,
    link: { kind: "candidate" as const, id: "cand_3" },
  },
  {
    id: 2,
    text: "AI scored Rahul Sharma – 91% match",
    time: "12 min ago",
    icon: "spark" as DemoActivityIcon,
    link: { kind: "candidate" as const, id: "cand_1" },
  },
  {
    id: 3,
    text: "Interview scheduled with Priya Singh",
    time: "1 hour ago",
    icon: "calendar" as DemoActivityIcon,
    link: { kind: "candidate" as const, id: "cand_2" },
  },
  {
    id: 4,
    text: "Resume analyzed for Backend Developer role",
    time: "2 hours ago",
    icon: "file" as DemoActivityIcon,
    link: { kind: "job" as const, id: "job_2" },
  },
] as const;

/** Weekly trend for analytics (demo). */
export const demoApplicationsTrend = [
  { week: "W1", applications: 1 },
  { week: "W2", applications: 1 },
  { week: "W3", applications: 1 },
  { week: "W4", applications: 1 },
];

/** Score buckets for distribution chart. */
export const demoScoreDistribution = [
  { range: "60–69", count: 0 },
  { range: "70–79", count: 1 },
  { range: "80–89", count: 2 },
  { range: "90–100", count: 1 },
];

export function isDemoJobId(id: string): boolean {
  return id.startsWith("job_");
}

export function isDemoCandidateId(id: string): boolean {
  return id.startsWith("cand_");
}

export function demoJobsAsJobList(): Job[] {
  return demoJobs.map((j) => ({
    id: j.id,
    title: j.title,
    description: `Demo role — ${j.title}. Location: ${j.location}.`,
    requirements: "React, TypeScript, and collaboration in an agile team (sample).",
    status: "PUBLISHED",
    created_at: new Date().toISOString(),
  }));
}

/** Local analytics snapshot for demo job ids (avoids failed API calls). */
export function getDemoAnalyticsSnapshot(jobId: string) {
  const d = demoJobs.find((j) => j.id === jobId);
  return {
    applications: d?.applications ?? 0,
    average_score: d?.aiMatchAvg ?? 0,
    top_score: 0,
    bottom_score: 0,
  };
}

export function getDemoJobById(id: string): Job | null {
  const row = demoJobs.find((j) => j.id === id);
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: `Demo role — ${row.title}. Location: ${row.location}.`,
    requirements: "Sample requirements for demonstration.",
    status: "PUBLISHED",
    created_at: new Date().toISOString(),
  };
}

/** Map demo stage labels to API pipeline stages used by tables/boards. */
function mapDemoStageToPipeline(stage: string): string {
  if (stage === "AI Shortlisted") return "Screening";
  if (stage === "Interview") return "Interview";
  if (stage === "Applied") return "Applied";
  return "Applied";
}

export function demoCandidatesToRanked(list: readonly (typeof demoCandidates)[number][]): RankedCandidate[] {
  return list.map((c) => ({
    application_id: `demo_app_${c.id}`,
    candidate_name: c.name,
    candidate_email: `${c.name.toLowerCase().replace(/\s+/g, ".")}@demo.talentos.io`,
    overall_score: c.score,
    resume_score: Math.round(c.score * 0.45),
    interview_score: Math.round(c.score * 0.25),
    fit_score: c.score,
    stage: mapDemoStageToPipeline(c.stage),
  }));
}

export function getDemoCandidatesForJob(jobId: string): RankedCandidate[] {
  const job = demoJobs.find((j) => j.id === jobId);
  if (!job) return [];
  const role = job.title;
  const filtered = demoCandidates.filter((c) => c.role === role);
  return demoCandidatesToRanked(filtered.length > 0 ? filtered : demoCandidates.slice(0, 2));
}

export function getDemoCandidateById(id: string): DemoCandidate | null {
  const row = demoCandidates.find((c) => c.id === id);
  return row ?? null;
}

export function getDemoApplicationsRows() {
  return demoCandidates.map((c) => ({
    id: `demo_app_${c.id}`,
    candidateId: c.id,
    candidateName: c.name,
    role: c.role,
    stage: c.stage,
    score: c.score,
    indicator: c.indicator,
  }));
}
