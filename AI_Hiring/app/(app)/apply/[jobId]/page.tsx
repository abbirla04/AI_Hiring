"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ApplyForm from "@/components/ApplyForm";
import { getPublicJobById, type Job } from "@/lib/api";

export default function ApplyPage() {
  const params = useParams<{ jobId: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadJob() {
      try {
        const data = await getPublicJobById(params.jobId);
        setJob(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load job");
      } finally {
        setLoading(false);
      }
    }

    loadJob();
  }, [params.jobId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-slate-500">Loading application form...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={`/jobs/${params.jobId}`} className="text-sm text-[#2563EB] hover:underline">
          Back to Job
        </Link>
        <h1 className="mt-3 text-3xl font-semibold text-[#1E293B]">
          Apply for {job?.title ?? "this role"}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Fill in your details and upload your latest resume.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {!error ? <ApplyForm jobId={params.jobId} /> : null}
    </div>
  );
}

