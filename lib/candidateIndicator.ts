/**
 * Color-coded candidate status for UI (see product spec).
 * - Active Candidate → blue
 * - Non-Active Candidate → red
 * - Fulfilled Profile → green
 */

export type CandidateIndicatorKind = "active" | "non_active" | "fulfilled";

const LABELS: Record<CandidateIndicatorKind, string> = {
  active: "Active Candidate",
  non_active: "Non-Active Candidate",
  fulfilled: "Fulfilled Profile",
};

export function candidateIndicatorLabel(kind: CandidateIndicatorKind): string {
  return LABELS[kind];
}

export function indicatorFromPipelineStage(stage: string | undefined): CandidateIndicatorKind {
  const s = (stage ?? "").toLowerCase();
  if (s.includes("reject")) return "non_active";
  if (s === "offer" || s === "hired" || s.includes("fulfilled")) return "fulfilled";
  return "active";
}
