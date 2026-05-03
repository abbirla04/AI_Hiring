/**
 * Candidate portal auth (separate from recruiter JWT).
 * Uses cookie for middleware + localStorage for client fetches.
 */

const TOKEN_KEY = "candidate_jwt";
const ID_KEY = "candidate_id";
const NAME_KEY = "candidate_name";
const EMAIL_KEY = "candidate_email";
const COOKIE_NAME = "candidate_jwt";

export function getCandidateToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getCandidateId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ID_KEY);
}

export function setCandidateSession(
  token: string,
  candidateId: string,
  candidateName?: string,
  candidateEmail?: string,
): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ID_KEY, candidateId);
  if (candidateName) localStorage.setItem(NAME_KEY, candidateName);
  if (candidateEmail) localStorage.setItem(EMAIL_KEY, candidateEmail);
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
}

export function clearCandidateSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ID_KEY);
  localStorage.removeItem(NAME_KEY);
  localStorage.removeItem(EMAIL_KEY);
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; samesite=lax`;
}

export function getCandidateName(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(NAME_KEY);
}

export function getCandidateEmail(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(EMAIL_KEY);
}

export function requireCandidateToken(): string {
  const t = getCandidateToken();
  if (!t) throw new Error("Not signed in as a candidate.");
  return t;
}
