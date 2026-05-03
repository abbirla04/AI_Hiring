import type { ReactNode } from "react";

const STAGE_TONES: Record<string, string> = {
  Applied: "bg-slate-100 text-slate-700",
  Screening: "bg-blue-100 text-blue-700",
  Interview: "bg-purple-100 text-purple-700",
  Shortlisted: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
  Offer: "bg-emerald-100 text-emerald-700",
};

const API_STATUS_TO_LABEL: Record<string, string> = {
  submitted: "Applied",
  screening: "Screening",
  interviewing: "Interview",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  offer: "Offer",
  hired: "Offer",
};

const BASE =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";

/**
 * Map persisted API status or UI stage string to the canonical pipeline label used for colors.
 */
export function toPipelineStageLabel(stageOrStatus: string): string {
  const trimmed = stageOrStatus.trim();
  if (!trimmed) return "Applied";
  const lower = trimmed.toLowerCase();
  if (API_STATUS_TO_LABEL[lower]) return API_STATUS_TO_LABEL[lower];
  if (STAGE_TONES[trimmed]) return trimmed;
  return trimmed;
}

type StageBadgeProps = {
  /** UI stage label (e.g. "Interview") or API status (e.g. "interviewing"). */
  stage: string;
  className?: string;
  children?: ReactNode;
};

export default function StageBadge({ stage, className = "", children }: StageBadgeProps) {
  const label = toPipelineStageLabel(stage);
  const tone = STAGE_TONES[label] ?? "bg-slate-100 text-slate-700";

  return (
    <span className={`${BASE} ${tone} ${className}`.trim()} data-stage={label}>
      {children ?? label}
    </span>
  );
}
