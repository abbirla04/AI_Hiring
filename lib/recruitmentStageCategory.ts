/**
 * Three recruitment buckets for candidate list navigation (Applied, Shortlisted, Interview).
 * Maps demo labels (e.g. AI Shortlisted) and API-style stages (e.g. Screening, Interview).
 */

export const RECRUITMENT_STAGE_CATEGORIES = ["applied", "shortlisted", "interview"] as const;
export type RecruitmentStageCategory = (typeof RECRUITMENT_STAGE_CATEGORIES)[number];

export function recruitmentCategoryLabel(cat: RecruitmentStageCategory): string {
  const labels: Record<RecruitmentStageCategory, string> = {
    applied: "Applied",
    shortlisted: "Shortlisted",
    interview: "Interview",
  };
  return labels[cat];
}

export function isRecruitmentStageCategory(s: string): s is RecruitmentStageCategory {
  return (RECRUITMENT_STAGE_CATEGORIES as readonly string[]).includes(s);
}

/**
 * Returns one of the three categories, or null for stages outside these buckets (e.g. Offer, Hired).
 */
export function recruitmentCategoryFromStage(stage: string | undefined): RecruitmentStageCategory | null {
  const s = (stage ?? "").toLowerCase().trim();
  if (!s) return null;
  if (s.includes("interview")) return "interview";
  if (s.includes("shortlist") || s === "screening" || s.includes("screen")) return "shortlisted";
  if (s === "applied" || s.includes("apply")) return "applied";
  return null;
}

export function filterByRecruitmentCategory<T extends { stage: string }>(
  rows: readonly T[],
  category: RecruitmentStageCategory,
): T[] {
  return rows.filter((r) => recruitmentCategoryFromStage(r.stage) === category);
}
