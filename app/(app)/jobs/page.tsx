"use client";

import { useEffect, useState } from "react";
import JobListCard from "@/components/JobListCard";
import { getPublicJobs, type Job } from "@/lib/api";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadJobs() {
      try {
        setJobs(await getPublicJobs());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch jobs");
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#1E293B]">Browse Jobs</h1>
        <p className="mt-2 text-sm text-slate-500">
          Explore open roles and apply in minutes.
        </p>
      </div>

      {loading ? <p className="text-sm text-slate-500">Loading jobs...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {!loading && !error ? (
        jobs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <JobListCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center shadow-sm">
            <p className="text-sm text-slate-500">No jobs available right now.</p>
          </div>
        )
      ) : null}
    </div>
  );
}
