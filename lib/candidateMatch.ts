import type { Job } from "@/lib/candidateTypes";

/**
 * Simple overlap score between candidate skills and job requirements (0–100).
 */
export function computeMatchPercent(candidateSkills: string[], job: Job): number {
  const req = job.skillsRequired.map((s) => s.toLowerCase().trim()).filter(Boolean);
  const have = candidateSkills.map((s) => s.toLowerCase().trim()).filter(Boolean);
  if (req.length === 0) return 88;
  const set = new Set(have);
  let hit = 0;
  for (const r of req) {
    if (set.has(r) || [...set].some((h) => h.includes(r) || r.includes(h))) hit += 1;
  }
  return Math.round(Math.min(100, 60 + (hit / req.length) * 40));
}
