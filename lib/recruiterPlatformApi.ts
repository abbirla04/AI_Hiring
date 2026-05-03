import { requireRecruiterId } from "@/lib/auth";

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
  status: "applied" | "interview" | "offer";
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

function recruiterHeaders(): HeadersInit {
  const id = requireRecruiterId();
  return {
    "Content-Type": "application/json",
    "x-user-id": id,
    "x-user-role": "recruiter",
  };
}

export async function listRecruiterJobs(): Promise<RecruiterJob[]> {
  const res = await fetch("/api/jobs", {
    headers: recruiterHeaders(),
    cache: "no-store",
  });
  const data = (await res.json()) as { jobs?: RecruiterJob[]; error?: string };
  if (!res.ok) throw new Error(data.error ?? "Failed to fetch jobs");
  return data.jobs ?? [];
}

export async function createRecruiterJob(input: RecruiterCreateJobInput): Promise<RecruiterJob> {
  const res = await fetch("/api/jobs", {
    method: "POST",
    headers: recruiterHeaders(),
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as { job?: RecruiterJob; error?: string };
  if (!res.ok || !data.job) throw new Error(data.error ?? "Failed to create job");
  return data.job;
}

export async function listRecruiterJobApplications(jobId: string): Promise<RecruiterJobApplication[]> {
  const res = await fetch(`/api/applications?jobId=${encodeURIComponent(jobId)}`, {
    headers: recruiterHeaders(),
    cache: "no-store",
  });
  const data = (await res.json()) as { applications?: RecruiterJobApplication[]; error?: string };
  if (!res.ok) throw new Error(data.error ?? "Failed to fetch applications");
  return data.applications ?? [];
}

export async function deleteRecruiterJob(jobId: string): Promise<void> {
  const res = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`, {
    method: "DELETE",
    headers: recruiterHeaders(),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Failed to delete hiring project");
}
