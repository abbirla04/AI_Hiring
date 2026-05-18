import { requireToken } from "@/lib/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export type LiveCandidate = {
  applicationId: string;
  candidateId: string;
  name: string;
  email: string;
  skills: string[];
  experience: number;
  score: number | null;
  stage: string;
  appliedAt: string;
  job: { id: string; title: string; companyName: string } | null;
};

export type LiveCandidatesResponse = {
  candidates: LiveCandidate[];
  jobs: { id: string; title: string }[];
};

export async function fetchRecruiterCandidates(stage?: string): Promise<LiveCandidatesResponse> {
  const url = new URL(`${API_BASE_URL}/api/v1/recruiter/candidates`);
  if (stage) url.searchParams.set("stage", stage);

  const res = await fetch(url.toString(), {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${requireToken()}`,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(data.detail ?? "Failed to load candidates");
  }
  return (await res.json()) as LiveCandidatesResponse;
}

/**
 * Map a live application stage onto the UI indicator dot used by
 * `<CandidateStatusDot>` ("active" | "non_active" | "fulfilled").
 */
export function indicatorForStage(stage: string): "active" | "non_active" | "fulfilled" {
  const s = (stage ?? "").toLowerCase();
  if (s === "hired" || s === "offer") return "fulfilled";
  if (s === "rejected") return "non_active";
  return "active";
}
