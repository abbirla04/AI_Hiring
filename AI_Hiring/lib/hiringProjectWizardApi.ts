import { requireToken } from "@/lib/auth";

/**
 * Hiring-project wizard client — talks to the Express backend.
 * The wizard is treated as a thin layer over the v1 jobs API: a "hiring
 * project" is just a Job record. Configure/upload steps are accepted
 * but currently no-op on the backend until you wire them deeper.
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

type CreationMode = "job_description" | "job_title" | "duplicate_existing";
export type InterviewSetType =
  | "from_job_description"
  | "from_scratch"
  | "use_existing"
  | "duplicate_existing";

export type HiringProjectItem = {
  id: string;
  title: string;
  companyName: string;
  createdAt?: string;
};

function authHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${requireToken()}`,
  };
}

export async function listHiringProjects(): Promise<HiringProjectItem[]> {
  const res = await fetch(`${API_BASE_URL}/api/v1/hiring-projects`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new Error(data.detail ?? "Failed to fetch hiring projects");
  }
  return (await res.json()) as HiringProjectItem[];
}

export async function uploadJdFile(file: File) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE_URL}/api/v1/hiring-projects/wizard/upload-jd`, {
    method: "POST",
    headers: { Authorization: `Bearer ${requireToken()}` },
    body: form,
  });
  const data = (await res.json()) as {
    fileName?: string;
    mimeType?: string;
    size?: number;
    extractedText?: string;
    detail?: string;
  };
  if (!res.ok) throw new Error(data.detail ?? "Failed to upload JD");
  return data;
}

export async function initializeHiringProject(
  payload:
    | {
        mode: "job_description";
        projectName?: string;
        visibleJobTitle?: string;
        jobDescriptionText: string;
        jobDescriptionFileName?: string;
      }
    | {
        mode: "job_title";
        projectName?: string;
        visibleJobTitle?: string;
        jobTitle: string;
        department?: string;
        location?: string;
        employmentType?: string;
      }
    | { mode: "duplicate_existing"; sourceProjectId: string; newProjectName: string },
) {
  const res = await fetch(`${API_BASE_URL}/api/v1/hiring-projects/wizard/initialize`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { projectId?: string; projectTitle?: string; detail?: string };
  if (!res.ok || !data.projectId) throw new Error(data.detail ?? "Failed to create hiring project");
  return data;
}

export async function configureHiringProject(payload: {
  projectId: string;
  cvEvaluationEnabled: boolean;
  aiInterviewEnabled: boolean;
  interviewSetType?: InterviewSetType;
  interviewSetSourceId?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/api/v1/hiring-projects/wizard/configure`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { configured?: boolean; detail?: string };
  if (!res.ok || !data.configured) throw new Error(data.detail ?? "Failed to configure hiring project");
  return data;
}

export type WizardCreationMode = CreationMode;
