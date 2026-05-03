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
  jobId:
    | PlatformJob
    | string;
  candidateId: string;
  status: "applied" | "interview" | "offer";
  createdAt: string;
};

function authHeaders(candidateId: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    "x-user-id": candidateId,
    "x-user-role": "candidate",
  };
}

export async function fetchPlatformJobs(): Promise<PlatformJob[]> {
  const res = await fetch("/api/jobs", { cache: "no-store" });
  const data = (await res.json()) as { jobs?: PlatformJob[]; error?: string };
  if (!res.ok) throw new Error(data.error ?? "Failed to load jobs");
  return data.jobs ?? [];
}

export async function applyToPlatformJob(
  candidateId: string,
  jobId: string,
  candidateName?: string,
  candidateEmail?: string,
): Promise<void> {
  const res = await fetch("/api/applications", {
    method: "POST",
    headers: authHeaders(candidateId),
    body: JSON.stringify({ jobId, candidateName, candidateEmail }),
  });
  const data = (await res.json()) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Failed to apply");
}

export async function fetchPlatformApplications(
  candidateId: string,
): Promise<{ applications: PlatformApplication[]; stats: { applied: number; interviews: number; offers: number } }> {
  const res = await fetch(`/api/applications?candidateId=${encodeURIComponent(candidateId)}`, {
    headers: {
      "x-user-id": candidateId,
      "x-user-role": "candidate",
    },
    cache: "no-store",
  });
  const data = (await res.json()) as {
    applications?: PlatformApplication[];
    stats?: { applied: number; interviews: number; offers: number };
    error?: string;
  };
  if (!res.ok) throw new Error(data.error ?? "Failed to load applications");
  return {
    applications: data.applications ?? [],
    stats: data.stats ?? { applied: 0, interviews: 0, offers: 0 },
  };
}
