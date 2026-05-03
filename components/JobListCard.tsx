import Link from "next/link";
import type { Job } from "@/lib/api";

type JobListCardProps = {
  job: Job;
};

export default function JobListCard({ job }: JobListCardProps) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm transition hover:shadow-md">
      <h3 className="text-lg font-semibold text-[#1E293B]">{job.title}</h3>
      <p className="mt-3 line-clamp-3 text-sm text-slate-600">
        {job.description}
      </p>
      <div className="mt-5">
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

