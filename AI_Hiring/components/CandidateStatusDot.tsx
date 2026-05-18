"use client";

import type { CandidateIndicatorKind } from "@/lib/candidateIndicator";
import { candidateIndicatorLabel } from "@/lib/candidateIndicator";

const DOT_CLASS: Record<CandidateIndicatorKind, string> = {
  active: "bg-blue-500",
  non_active: "bg-red-500",
  fulfilled: "bg-green-500",
};

type CandidateStatusDotProps = {
  kind: CandidateIndicatorKind;
  className?: string;
  /** When true, show a short text label next to the dot (for legends). */
  showLabel?: boolean;
};

export default function CandidateStatusDot({ kind, className = "", showLabel = false }: CandidateStatusDotProps) {
  const label = candidateIndicatorLabel(kind);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} title={label}>
      <span
        className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white ${DOT_CLASS[kind]}`}
        aria-hidden
      />
      {showLabel ? <span className="text-xs text-slate-600">{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  );
}
