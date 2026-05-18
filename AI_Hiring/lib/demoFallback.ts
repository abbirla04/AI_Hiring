import type { Job } from "@/lib/api";
import { demoJobsAsJobList } from "@/lib/demoData";

/** If the API returned no jobs, use interactive demo jobs. */
export function jobsWithDemoFallback(apiJobs: Job[]): Job[] {
  if (apiJobs.length > 0) return apiJobs;
  return demoJobsAsJobList();
}

export function isDemoModeActive(apiJobs: Job[]): boolean {
  return apiJobs.length === 0;
}
