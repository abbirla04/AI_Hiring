"use client";

import type { Job } from "@/lib/candidateTypes";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

type JobCardProps = {
  job: Job;
  idAttr?: string;
  onApply?: () => void;
  onViewDetails?: () => void;
  applyLabel?: string;
  applyDisabled?: boolean;
  showMatch?: boolean;
  matchPercent?: number;
  showDescription?: boolean;
  variant?: "default" | "compact";
};

export default function JobCard({
  job,
  idAttr,
  onApply,
  onViewDetails,
  applyLabel = "Apply",
  applyDisabled = false,
  showMatch,
  matchPercent,
  showDescription = false,
  variant = "default",
}: JobCardProps) {
  return (
    <Card
      padding={variant === "compact" ? "p-4" : "p-5"}
      id={idAttr}
      className="rounded-xl border-slate-200/90 transition hover:shadow-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-900">{job.title}</h3>
          <p className="mt-1 text-sm text-slate-500">{job.company}</p>
        </div>
        {showMatch && matchPercent != null ? (
          <span className="shrink-0 rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
            {matchPercent}% match
          </span>
        ) : null}
      </div>

      {showDescription && job.description ? (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{job.description}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {job.skillsRequired.slice(0, 6).map((s) => (
          <span
            key={s}
            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
          >
            {s}
          </span>
        ))}
        {job.skillsRequired.length > 6 ? (
          <span className="text-xs text-slate-400">+{job.skillsRequired.length - 6}</span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {onApply ? (
          <Button
            type="button"
            disabled={applyDisabled}
            onClick={onApply}
            className="inline-flex items-center justify-center bg-slate-700 px-4 py-2 font-medium shadow-sm hover:bg-slate-800"
          >
            {applyLabel}
          </Button>
        ) : null}
        {onViewDetails ? (
          <Button
            type="button"
            variant="secondary"
            onClick={onViewDetails}
            className="inline-flex items-center justify-center px-4 py-2 font-medium"
          >
            View Details
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
