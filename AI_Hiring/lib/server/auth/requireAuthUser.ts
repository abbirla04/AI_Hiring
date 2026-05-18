import { NextResponse } from "next/server";

export type AuthRole = "candidate" | "recruiter";

export type AuthUser = {
  id: string;
  role: AuthRole;
};

/**
 * Next.js Route Handler equivalent of `req.user`.
 * In production, replace this with your auth/session verifier.
 */
export function getAuthUser(request: Request): AuthUser | null {
  const id = request.headers.get("x-user-id")?.trim();
  const roleRaw = request.headers.get("x-user-role")?.trim();

  if (!id || !roleRaw) return null;
  if (roleRaw !== "candidate" && roleRaw !== "recruiter") return null;

  return { id, role: roleRaw };
}

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}
