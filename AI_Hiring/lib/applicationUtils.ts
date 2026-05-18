import type { Application, Job } from "@/lib/candidateTypes";

export function getApplicationJobId(a: Application): string | null {
  if (typeof a.jobId === "object" && a.jobId && "_id" in a.jobId) {
    return String((a.jobId as Job)._id);
  }
  if (typeof a.jobId === "string") return a.jobId;
  return null;
}
