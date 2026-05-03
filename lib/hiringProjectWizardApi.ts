import { requireRecruiterId } from "@/lib/auth";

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

function recruiterHeaders() {
  const recruiterId = requireRecruiterId();
  return {
    "Content-Type": "application/json",
    "x-user-id": recruiterId,
    "x-user-role": "recruiter",
  };
}

export async function listHiringProjects(): Promise<HiringProjectItem[]> {
  const res = await fetch("/api/hiring-projects", {
    headers: recruiterHeaders(),
    cache: "no-store",
  });
  const data = (await res.json()) as { projects?: HiringProjectItem[]; error?: string };
  if (!res.ok) throw new Error(data.error ?? "Failed to fetch hiring projects");
  return data.projects ?? [];
}

export async function uploadJdFile(file: File) {
  const recruiterId = requireRecruiterId();
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/hiring-projects/wizard/upload-jd", {
    method: "POST",
    headers: {
      "x-user-id": recruiterId,
      "x-user-role": "recruiter",
    },
    body: form,
  });
  const data = (await res.json()) as {
    fileName?: string;
    mimeType?: string;
    size?: number;
    extractedText?: string;
    error?: string;
  };
  if (!res.ok) throw new Error(data.error ?? "Failed to upload JD");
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
  const res = await fetch("/api/hiring-projects/wizard/initialize", {
    method: "POST",
    headers: recruiterHeaders(),
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { projectId?: string; projectTitle?: string; error?: string };
  if (!res.ok || !data.projectId) throw new Error(data.error ?? "Failed to create hiring project");
  return data;
}

export async function configureHiringProject(payload: {
  projectId: string;
  cvEvaluationEnabled: boolean;
  aiInterviewEnabled: boolean;
  interviewSetType?: InterviewSetType;
  interviewSetSourceId?: string;
}) {
  const res = await fetch("/api/hiring-projects/wizard/configure", {
    method: "POST",
    headers: recruiterHeaders(),
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { configured?: boolean; error?: string };
  if (!res.ok || !data.configured) throw new Error(data.error ?? "Failed to configure hiring project");
  return data;
}

export type WizardCreationMode = CreationMode;
