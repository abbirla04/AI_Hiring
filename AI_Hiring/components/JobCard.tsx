import Link from "next/link";
import type { Job } from "@/lib/api";

type JobCardProps = {
  job: Job;
};

export default function JobCard({ job }: JobCardProps) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between">
        <h3 className="text-lg font-semibold text-[#1E293B]">{job.title}</h3>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB]">
          {job.status}
        </span>
      </div>
      <p className="line-clamp-2 text-sm text-slate-600">{job.description}</p>
      <p className="mt-3 line-clamp-1 text-xs text-slate-500">{job.requirements ?? "No requirements added"}</p>
      <div className="mt-5 flex gap-3">
        <Link href={`/jobs/${job.id}`} className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white">
          View Candidates
        </Link>
      </div>
    </div>
  );
}
