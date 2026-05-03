import type { Application, CandidateProfile, Job } from "@/lib/candidateTypes";

const BASE =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_CANDIDATE_API_URL ?? "http://localhost:5000")
    : process.env.NEXT_PUBLIC_CANDIDATE_API_URL ?? "http://localhost:5000";

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("Invalid JSON response");
  }
}

function authHeaders(token: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchJobs(): Promise<Job[]> {
  const res = await fetch(`${BASE}/api/jobs`, { cache: "no-store" });
  const data = await parseJson<{ success?: boolean; data?: { jobs?: Job[] }; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message ?? "Failed to load jobs");
  }
  return data.data?.jobs ?? [];
}

export async function fetchCandidateProfile(
  token: string,
  candidateId: string,
): Promise<CandidateProfile> {
  const res = await fetch(`${BASE}/api/candidate/profile/${candidateId}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
  const data = await parseJson<{ success?: boolean; data?: { candidate?: CandidateProfile }; message?: string }>(
    res,
  );
  if (!res.ok) {
    throw new Error(data.message ?? "Failed to load profile");
  }
  if (!data.data?.candidate) throw new Error("Profile not found");
  return data.data.candidate;
}

export async function applyToJob(
  token: string,
  candidateId: string,
  jobId: string,
): Promise<void> {
  const res = await fetch(`${BASE}/api/application/apply`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ candidateId, jobId }),
  });
  const data = await parseJson<{ success?: boolean; message?: string }>(res);
  if (!res.ok) {
    throw new Error(data.message ?? "Failed to apply");
  }
}

export async function fetchCandidateApplications(
  token: string,
  candidateId: string,
): Promise<Application[]> {
  const res = await fetch(`${BASE}/api/application/candidate/${candidateId}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
  const data = await parseJson<{
    success?: boolean;
    data?: { applications?: Application[] };
    message?: string;
  }>(res);
  if (!res.ok) {
    throw new Error(data.message ?? "Failed to load applications");
  }
  return data.data?.applications ?? [];
}

export async function registerCandidate(body: {
  name: string;
  email: string;
  password: string;
  skills?: string[];
  experience?: number;
}): Promise<{ token: string; candidate: CandidateProfile }> {
  const res = await fetch(`${BASE}/api/candidate/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{
    success?: boolean;
    data?: { token?: string; candidate?: CandidateProfile };
    message?: string;
  }>(res);
  if (!res.ok) {
    throw new Error(data.message ?? "Registration failed");
  }
  const token = data.data?.token;
  const candidate = data.data?.candidate;
  if (!token || !candidate) throw new Error("Invalid registration response");
  return { token, candidate };
}

export async function loginCandidate(
  email: string,
  password: string,
): Promise<{ token: string; candidate: CandidateProfile }> {
  const res = await fetch(`${BASE}/api/candidate/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson<{
    success?: boolean;
    data?: { token?: string; candidate?: CandidateProfile };
    message?: string;
  }>(res);
  if (!res.ok) {
    throw new Error(data.message ?? "Login failed");
  }
  const token = data.data?.token;
  const candidate = data.data?.candidate;
  if (!token || !candidate) throw new Error("Invalid login response");
  return { token, candidate };
}

export async function uploadCandidateResume(token: string, file: File): Promise<{ resumeUrl: string }> {
  const form = new FormData();
  form.append("resume", file, file.name || "resume.pdf");

  const res = await fetch(`${BASE}/api/candidate/resume`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  const data = await parseJson<{
    success?: boolean;
    message?: string;
    data?: { resumeUrl?: string };
  }>(res);

  if (!res.ok) {
    throw new Error(data.message ?? "Failed to upload resume");
  }

  const resumeUrl = data.data?.resumeUrl;
  if (!resumeUrl) {
    throw new Error("Upload succeeded but resume URL was missing");
  }

  return { resumeUrl };
}
