/**
 * Compute a candidate's overall "fit score" used for ranking applicants on
 * a recruiter's job. This is the heart of the recruiter ranking experience —
 * the value shown in `RankedCandidate.fit_score` on the frontend.
 *
 * Inputs:
 *   - resumeScore     0–100 (number | null)   — AI-assessed resume relevance
 *   - interviewScore  0–100 (number | null)   — AI-assessed interview answers
 *   - weights:        { resumeWeight: number, interviewWeight: number }
 *                     read from JobScoreConfig (each side defaults to 0.5)
 *
 * Returns: number 0–100, rounded to 1 decimal.
 *
 * Default policy (sane starting point — refine in your business logic):
 *   1. If both scores are present → weighted average using weights.
 *   2. If only resume present     → return resumeScore (no penalty yet).
 *   3. If only interview present  → return interviewScore.
 *   4. If neither                 → 0.
 *
 * Notes:
 *   - Weights are normalised to sum to 1 so callers can pass any positive
 *     pair (e.g. 0.6/0.4, or 60/40).
 */
function computeFitScore(resumeScore, interviewScore, weights = {}) {
  const wr = Math.max(0, Number(weights.resumeWeight ?? 0.5));
  const wi = Math.max(0, Number(weights.interviewWeight ?? 0.5));
  const total = wr + wi || 1;
  const nr = wr / total;
  const ni = wi / total;

  const hasResume = resumeScore !== null && resumeScore !== undefined;
  const hasInterview = interviewScore !== null && interviewScore !== undefined;

  let score;
  if (hasResume && hasInterview) {
    score = resumeScore * nr + interviewScore * ni;
  } else if (hasResume) {
    score = resumeScore;
  } else if (hasInterview) {
    score = interviewScore;
  } else {
    score = 0;
  }

  return Math.round(score * 10) / 10;
}

module.exports = { computeFitScore };
