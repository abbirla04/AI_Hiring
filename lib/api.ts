import { formatApiErrorDetail, requireToken } from "@/lib/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

type RequestOptions = RequestInit & {
  auth?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers ?? {});
  headers.set("Content-Type", "application/json");

  if (options.auth) {
    headers.set("Authorization", `Bearer ${requireToken()}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const body = (await response.json()) as { detail?: unknown };
      detail = formatApiErrorDetail(body.detail, detail);
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export type Job = {
  id: string;
  user_id?: string;
  title: string;
  description: string;
  requirements?: string | null;
  status: string;
  created_at?: string;
  updated_at?: string;
};

export type RankedCandidate = {
  application_id: string;
  candidate_name: string;
  candidate_email?: string;
  /** Raw resume composite score (0–100); kept for legacy charts. */
  overall_score: number;
  resume_score: number;
  interview_score: number;
  fit_score: number;
  /** Recruiter pipeline label from API (e.g. Interview). */
  stage?: string;
};

export type ScoreResponse = {
  overall_score: number;
  dimensions: Record<string, number>;
  summary: string;
  model_version: string;
};

export type FitScoreBreakdown = {
  resume_score: number;
  interview_score: number;
  fit_score: number;
};

export type ApplicationDetail = {
  id: string;
  job_id: string;
  candidate_name: string;
  candidate_email: string;
  status: string;
  created_at: string;
  updated_at: string;
  fit_score_breakdown?: FitScoreBreakdown | null;
};

export type JobAnalytics = {
  applications: number;
  average_score: number;
  top_score: number;
  bottom_score: number;
};

export type ActivityEvent = {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  message: string;
  created_at: string;
};

export async function getRecruiterActivity(): Promise<ActivityEvent[]> {
  return request<ActivityEvent[]>("/api/v1/recruiter/activity", {
    method: "GET",
    auth: true,
  });
}

export type SearchResponse = {
  jobs: { id: string; title: string }[];
  candidates: { application_id: string; name: string }[];
};

export async function recruiterSearch(q: string): Promise<SearchResponse> {
  const params = new URLSearchParams();
  params.set("q", q);
  return request<SearchResponse>(`/api/v1/search?${params.toString()}`, {
    method: "GET",
    auth: true,
  });
}

export async function getJobs(): Promise<Job[]> {
  return request<Job[]>("/api/v1/jobs", { method: "GET", auth: true });
}

export type JobStatus = "draft" | "published" | "closed";

export type JobCreatePayload = {
  title: string;
  description: string;
  requirements?: string | null;
  status?: JobStatus | null;
};

export async function createJob(payload: JobCreatePayload): Promise<Job> {
  return request<Job>("/api/v1/jobs", {
    method: "POST",
    body: JSON.stringify({
      title: payload.title,
      description: payload.description,
      requirements: payload.requirements ?? null,
      status: payload.status ?? undefined,
    }),
    auth: true,
  });
}

export type JobUpdatePayload = {
  title?: string;
  description?: string;
  requirements?: string | null;
  status?: JobStatus | null;
};

export async function patchJob(jobId: string, payload: JobUpdatePayload): Promise<Job> {
  return request<Job>(`/api/v1/jobs/${jobId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    auth: true,
  });
}

export async function getPublicJobs(): Promise<Job[]> {
  return request<Job[]>("/api/v1/jobs", { method: "GET" });
}

export async function getPublicJobById(jobId: string): Promise<Job> {
  return request<Job>(`/api/v1/jobs/${jobId}`, { method: "GET" });
}

export async function getRankedApplications(jobId: string): Promise<RankedCandidate[]> {
  return request<RankedCandidate[]>(`/api/v1/jobs/${jobId}/ranked-applications`, {
    method: "GET",
    auth: true,
  });
}

export type JobScoreConfig = {
  id: string;
  job_id: string;
  resume_weight: number;
  interview_weight: number;
  created_at: string;
  updated_at: string;
};

export async function getJobScoreConfig(jobId: string): Promise<JobScoreConfig> {
  return request<JobScoreConfig>(`/api/v1/jobs/${jobId}/score-config`, {
    method: "GET",
    auth: true,
  });
}

export async function patchJobScoreConfig(
  jobId: string,
  payload: { resume_weight: number; interview_weight: number },
): Promise<JobScoreConfig> {
  return request<JobScoreConfig>(`/api/v1/jobs/${jobId}/score-config`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    auth: true,
  });
}

export type InterviewSetSummary = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type InterviewQuestionInput = {
  question_text: string;
  evaluation_dimension: string;
};

export type InterviewSetCreatePayload = {
  name: string;
  description?: string | null;
  questions: InterviewQuestionInput[];
};

export type InterviewQuestionItem = {
  id: string;
  question_text: string;
  evaluation_dimension: string;
};

export type InterviewSetDetail = InterviewSetSummary & {
  questions: InterviewQuestionItem[];
};

export type JobInterviewSetLink = {
  id: string;
  job_id: string;
  interview_set: InterviewSetSummary;
};

export async function listInterviewSets(): Promise<InterviewSetSummary[]> {
  return request<InterviewSetSummary[]>("/api/v1/interview-sets", {
    method: "GET",
    auth: true,
  });
}

export async function createInterviewSet(payload: InterviewSetCreatePayload): Promise<InterviewSetDetail> {
  return request<InterviewSetDetail>("/api/v1/interview-sets", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      description: payload.description ?? null,
      questions: payload.questions,
    }),
    auth: true,
  });
}

export async function listJobInterviewSets(jobId: string): Promise<JobInterviewSetLink[]> {
  return request<JobInterviewSetLink[]>(`/api/v1/jobs/${jobId}/interview-sets`, {
    method: "GET",
    auth: true,
  });
}

export async function attachJobInterviewSet(
  jobId: string,
  interviewSetId: string,
): Promise<JobInterviewSetLink> {
  return request<JobInterviewSetLink>(`/api/v1/jobs/${jobId}/interview-sets`, {
    method: "POST",
    auth: true,
    body: JSON.stringify({ interview_set_id: interviewSetId }),
  });
}

export async function detachJobInterviewSet(jobId: string, interviewSetId: string): Promise<void> {
  await request(`/api/v1/jobs/${jobId}/interview-sets/${interviewSetId}`, {
    method: "DELETE",
    auth: true,
  });
}

export type ScheduledInterview = {
  id: string;
  application_id: string;
  scheduled_at: string;
  duration_minutes: number;
  interviewer_name: string;
  meeting_link: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ScheduledInterviewCreatePayload = {
  scheduled_at: string;
  duration_minutes: number;
  interviewer_name: string;
  meeting_link: string;
  notes?: string | null;
};

export async function listApplicationInterviews(applicationId: string): Promise<ScheduledInterview[]> {
  return request<ScheduledInterview[]>(`/api/v1/applications/${applicationId}/interviews`, {
    method: "GET",
    auth: true,
  });
}

export async function createApplicationInterview(
  applicationId: string,
  payload: ScheduledInterviewCreatePayload,
): Promise<ScheduledInterview> {
  return request<ScheduledInterview>(`/api/v1/applications/${applicationId}/interviews`, {
    method: "POST",
    body: JSON.stringify(payload),
    auth: true,
  });
}

export async function getApplication(applicationId: string): Promise<ApplicationDetail> {
  return request<ApplicationDetail>(`/api/v1/applications/${applicationId}`, {
    method: "GET",
    auth: true,
  });
}

export async function patchApplicationStage(applicationId: string, stage: string): Promise<void> {
  await request(`/api/v1/applications/${applicationId}`, {
    method: "PATCH",
    body: JSON.stringify({ stage }),
    auth: true,
  });
}

export async function getApplicationScore(applicationId: string): Promise<ScoreResponse> {
  return request<ScoreResponse>(`/api/v1/applications/${applicationId}/score`, {
    method: "GET",
    auth: true,
  });
}

export async function generateInterviewQuestions(applicationId: string): Promise<{ questions: string[] }> {
  return request<{ questions: string[] }>(
    `/api/v1/applications/${applicationId}/interview-questions`,
    {
      method: "POST",
      auth: true,
      body: JSON.stringify({}),
    },
  );
}

export async function getJobAnalytics(jobId: string): Promise<JobAnalytics> {
  return request<JobAnalytics>(`/api/v1/jobs/${jobId}/analytics`, {
    method: "GET",
    auth: true,
  });
}

export type ApplicationCreateRequest = {
  candidate_name: string;
  candidate_email: string;
};

export type ApplicationCreateResponse = {
  id: string;
  job_id: string;
  candidate_name: string | null;
  candidate_email: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export async function applyToJob(
  jobId: string,
  payload: ApplicationCreateRequest,
): Promise<ApplicationCreateResponse> {
  return request<ApplicationCreateResponse>(`/api/v1/jobs/${jobId}/applications`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadResumeForApplication(
  applicationId: string,
  file: File,
): Promise<{ artifact_id: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/v1/applications/${applicationId}/resume`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    let detail = "Resume upload failed";
    try {
      const body = (await response.json()) as { detail?: string };
      detail = body.detail ?? detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return (await response.json()) as { artifact_id: string };
}
