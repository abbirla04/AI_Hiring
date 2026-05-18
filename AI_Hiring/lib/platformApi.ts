/**
 * Candidate-facing "platform" client. Talks to the Express backend
 * (NEXT_PUBLIC_CANDIDATE_API_URL or NEXT_PUBLIC_API_BASE_URL — both default
 * to the same :4000 process now).
 */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_CANDIDATE_API_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "http://localhost:4000";

export type PlatformJob = {
  _id: string;
  title: string;
  description: string;
  skillsRequired: string[];
  location?: string;
  salary?: string;
  companyName: string;
  recruiterId: string;
  createdAt: string;
};

export type PlatformApplication = {
  _id: string;
  jobId: PlatformJob | string;
  candidateId: string;
  status: "applied" | "interview" | "offer" | "screening" | "rejected" | "hired";
  createdAt: string;
};

function readCandidateToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("candidate_jwt");
}

function authHeaders(): HeadersInit {
  const token = readCandidateToken();
  const base: Record<string, string> = { "Content-Type": "application/json" };
  if (token) base.Authorization = `Bearer ${token}`;
  return base;
}

export async function fetchPlatformJobs(): Promise<PlatformJob[]> {
  const res = await fetch(`${API_BASE_URL}/api/jobs`, { cache: "no-store" });
  const data = (await res.json()) as {
    success?: boolean;
    data?: { jobs?: PlatformJob[] };
    message?: string;
  };
  if (!res.ok) throw new Error(data.message ?? "Failed to load jobs");
  return data.data?.jobs ?? [];
}

export async function applyToPlatformJob(
  candidateId: string,
  jobId: string,
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/application/apply`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ candidateId, jobId }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(data.message ?? "Failed to apply");
  }
}

export async function fetchPlatformApplications(
  candidateId: string,
): Promise<{
  applications: PlatformApplication[];
  stats: { applied: number; interviews: number; offers: number };
}> {
  const res = await fetch(
    `${API_BASE_URL}/api/application/candidate/${encodeURIComponent(candidateId)}`,
    {
      headers: authHeaders(),
      cache: "no-store",
    },
  );
  const data = (await res.json()) as {
    success?: boolean;
    data?: { applications?: PlatformApplication[] };
    message?: string;
  };
  if (!res.ok) throw new Error(data.message ?? "Failed to load applications");
  const applications = data.data?.applications ?? [];
  const stats = applications.reduce(
    (acc, app) => {
      if (app.status === "applied" || app.status === "screening") acc.applied += 1;
      if (app.status === "interview") acc.interviews += 1;
      if (app.status === "offer" || app.status === "hired") acc.offers += 1;
      return acc;
    },
    { applied: 0, interviews: 0, offers: 0 },
  );
  return { applications, stats };
}
