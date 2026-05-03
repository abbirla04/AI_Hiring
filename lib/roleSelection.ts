export type AppRole = "candidate" | "recruiter";

const STORAGE_KEY = "talentos_selected_role";

export function setSelectedRole(role: AppRole): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, role);
}

export function getSelectedRole(): AppRole | null {
  if (typeof window === "undefined") return null;
  const value = localStorage.getItem(STORAGE_KEY);
  if (value === "candidate" || value === "recruiter") return value;
  return null;
}

export function clearSelectedRole(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function roleLabel(role: AppRole): string {
  return role === "candidate" ? "Candidate" : "Recruiter";
}

export function clearAllRoleSessions(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("candidate_jwt");
  localStorage.removeItem("candidate_id");
  localStorage.removeItem("candidate_name");
  localStorage.removeItem("candidate_email");
  localStorage.removeItem("recruiter_jwt");
  localStorage.removeItem("recruiter_id");

  document.cookie = "candidate_jwt=; path=/; max-age=0; samesite=lax";
  document.cookie = "recruiter_jwt=; path=/; max-age=0; samesite=lax";
}
