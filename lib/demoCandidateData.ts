import type { Application, CandidateProfile, Job } from "@/lib/candidateTypes";
import type { PlatformApplication, PlatformJob } from "@/lib/platformApi";

export const DEMO_CANDIDATE_PROFILE: CandidateProfile = {
  _id: "demo-candidate-1",
  name: "Demo Candidate",
  email: "candidate@example.com",
  skills: ["React", "TypeScript", "Node.js", "MongoDB", "TailwindCSS"],
  experience: 2,
  aiResumeScore: 82,
};

export const DEMO_PLATFORM_JOBS: PlatformJob[] = [
  {
    _id: "demo-job-1",
    title: "Frontend Engineer",
    description: "Build scalable UI with React and TypeScript.",
    skillsRequired: ["React", "TypeScript", "TailwindCSS"],
    location: "Remote",
    salary: "8-12 LPA",
    companyName: "TalentOS",
    recruiterId: "demo-recruiter",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "demo-job-2",
    title: "Full Stack Developer",
    description: "Work across Node APIs and modern frontend systems.",
    skillsRequired: ["Node.js", "Express", "React", "MongoDB"],
    location: "Bangalore",
    salary: "10-15 LPA",
    companyName: "Star Wire",
    recruiterId: "demo-recruiter",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "demo-job-3",
    title: "AI Engineer",
    description: "Design and integrate AI workflows into products.",
    skillsRequired: ["Python", "LLMs", "MLOps"],
    location: "Hybrid",
    salary: "12-18 LPA",
    companyName: "Neuro Labs",
    recruiterId: "demo-recruiter",
    createdAt: new Date().toISOString(),
  },
];

export const DEMO_PLATFORM_APPLICATIONS: PlatformApplication[] = [
  {
    _id: "demo-app-1",
    candidateId: "demo-candidate-1",
    jobId: DEMO_PLATFORM_JOBS[0],
    status: "applied",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "demo-app-2",
    candidateId: "demo-candidate-1",
    jobId: DEMO_PLATFORM_JOBS[1],
    status: "interview",
    createdAt: new Date().toISOString(),
  },
  {
    _id: "demo-app-3",
    candidateId: "demo-candidate-1",
    jobId: DEMO_PLATFORM_JOBS[2],
    status: "offer",
    createdAt: new Date().toISOString(),
  },
];

export const DEMO_PLATFORM_STATS = {
  applied: 1,
  interviews: 1,
  offers: 1,
};

export function mapPlatformJobToCandidateJob(job: PlatformJob): Job {
  return {
    _id: job._id,
    title: job.title,
    description: job.description,
    company: job.companyName,
    skillsRequired: job.skillsRequired,
    createdAt: job.createdAt,
  };
}

export function toCandidateApplications(apps: PlatformApplication[]): Application[] {
  return apps.map((app) => ({
    _id: app._id,
    candidateId: app.candidateId,
    jobId:
      typeof app.jobId === "string"
        ? app.jobId
        : {
            _id: app.jobId._id,
            title: app.jobId.title,
            company: app.jobId.companyName,
            description: app.jobId.description,
            skillsRequired: app.jobId.skillsRequired,
            createdAt: app.jobId.createdAt,
          },
    status: app.status,
    appliedAt: app.createdAt,
  }));
}
