"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getPublicJobById, type Job } from "@/lib/api";

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadJob() {
      try {
        const data = await getPublicJobById(params.id);
        setJob(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch job details");
      } finally {
        setLoading(false);
      }
    }

    loadJob();
  }, [params.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <p className="text-sm text-slate-500">Loading job...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-[#1E293B]">
          {job?.title ?? "Job Details"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Review role expectations and apply when ready.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {!error && job ? (
        <>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#1E293B]">Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {job.description}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#1E293B]">Requirements</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {job.requirements ?? "No specific requirements listed."}
            </p>
          </div>

          <div>
            <Link
              href={`/apply/${job.id}`}
              className="inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Apply Now
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
