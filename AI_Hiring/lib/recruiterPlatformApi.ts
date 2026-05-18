import { requireToken } from "@/lib/auth";

/**
 * Recruiter "platform" client — talks to the Express backend on :4000
 * (NEXT_PUBLIC_API_BASE_URL). Returns shapes the existing recruiter pages
 * expect (camelCase, `_id`), even though the v1 wire is snake_case.
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export type RecruiterJob = {
  _id: string;
  title: string;
  description: string;
  skillsRequired: string[];
  location: string;
  salary: string;
  recruiterId: string;
  companyName: string;
  createdAt: string;
};

export type RecruiterJobApplication = {
  _id: string;
  status: "applied" | "interview" | "offer" | "screening" | "rejected" | "hired";
  createdAt: string;
  candidateId:
    | string
    | {
        _id: string;
        name?: string;
        email?: string;
      };
};

export type RecruiterCreateJobInput = {
  title: string;
  description: string;
  skillsRequired: string[];
  location: string;
  salary: string;
  companyName: string;
};

function authHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${requireToken()}`,
  };
}

type V1Job = {
  id: string;
  user_id?: string;
  title: string;
  description: string;
  requirements?: string | null;
  status?: string;
  created_at?: string;
  updated_at?: string;
  // Optional extras returned by the new platform-shape endpoint.
  skills_required?: string[];
  location?: string;
  salary?: string;
  company_name?: string;
};

function v1JobToRecruiterJob(j: V1Job): RecruiterJob {
  return {
    _id: j.id,
    title: j.title,
    description: j.description,
    skillsRequired: j.skills_required ?? [],
    location: j.location ?? "",
    salary: j.salary ?? "",
    recruiterId: j.user_id ?? "",
    companyName: j.company_name ?? "",
    createdAt: j.created_at ?? new Date().toISOString(),
  };
}

export async function listRecruiterJobs(): Promise<RecruiterJob[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/jobs?shape=platform`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(data.detail ?? "Failed to fetch jobs");
  }
  const jobs = (await res.json()) as V1Job[];
  return jobs.map(v1JobToRecruiterJob);
}

export async function createRecruiterJob(input: RecruiterCreateJobInput): Promise<RecruiterJob> {
  const res = await fetch(`${API_BASE_URL}/api/v1/jobs`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      title: input.title,
      description: input.description,
      requirements: null,
      status: "published",
      companyName: input.companyName,
      skillsRequired: input.skillsRequired,
      location: input.location,
      salary: input.salary,
    }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(data.detail ?? "Failed to create job");
  }
  const job = (await res.json()) as V1Job;
  return v1JobToRecruiterJob({
    ...job,
    skills_required: input.skillsRequired,
    location: input.location,
    salary: input.salary,
    company_name: input.companyName,
  });
}

export async function listRecruiterJobApplications(jobId: string): Promise<RecruiterJobApplication[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/jobs/${encodeURIComponent(jobId)}/platform-applications`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(data.detail ?? "Failed to fetch applications");
  }
  return (await res.json()) as RecruiterJobApplication[];
}

export async function deleteRecruiterJob(jobId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/v1/jobs/${encodeURIComponent(jobId)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(data.detail ?? "Failed to delete hiring project");
  }
}
