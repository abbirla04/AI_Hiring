/** Types aligned with Express candidate backend (MongoDB / Mongoose). */

export type CandidateProfile = {
  _id: string;
  name: string;
  email: string;
  skills: string[];
  experience: number;
  resumeUrl?: string;
  aiResumeScore?: number | null;
  createdAt?: string;
};

export type Job = {
  _id: string;
  title: string;
  company: string;
  description: string;
  skillsRequired: string[];
  createdAt?: string;
};

export type Application = {
  _id: string;
  candidateId: string;
  jobId: Job | string;
  status: string;
  aiInterviewScore?: number | null;
  appliedAt: string;
};

export type InterviewItem = {
  id: string;
  jobTitle: string;
  company: string;
  scheduledAt: string;
  jobId: string;
};
