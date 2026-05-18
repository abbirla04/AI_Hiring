export type LoginPayload = {
  email: string;
  password: string;
};

export type ApiError = {
  /** FastAPI may send a string, a list of validation errors, or a single object. */
  detail?: unknown;
};

/** Turn FastAPI `detail` into a readable string (avoids `[object Object]` in the UI). */
export function formatApiErrorDetail(detail: unknown, fallback: string): string {
  if (detail == null || detail === "") return fallback;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const parts = detail.map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && "msg" in item) {
        const m = (item as { msg?: unknown }).msg;
        if (typeof m === "string") return m;
      }
      return null;
    });
    const joined = parts.filter(Boolean).join("; ");
    return joined || fallback;
  }
  if (typeof detail === "object") {
    const o = detail as Record<string, unknown>;
    if (typeof o.message === "string") return o.message;
    if (typeof o.msg === "string") return o.msg;
  }
  return fallback;
}

const TOKEN_KEY = "recruiter_jwt";
const TOKEN_COOKIE_KEY = "recruiter_jwt";
const RECRUITER_ID_KEY = "recruiter_id";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";
const DEMO_RECRUITER_EMAIL = "recruiter@example.com";
const DEMO_RECRUITER_PASSWORD = "Password123!";
const DEMO_RECRUITER_TOKEN = "demo_recruiter_local_token";

function canUseLocalRecruiterDemo(payload: LoginPayload): boolean {
  return payload.email.trim().toLowerCase() === DEMO_RECRUITER_EMAIL && payload.password === DEMO_RECRUITER_PASSWORD;
}

export function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
  if (!localStorage.getItem(RECRUITER_ID_KEY)) {
    // Stable demo recruiter identity (valid Mongo ObjectId format).
    localStorage.setItem(RECRUITER_ID_KEY, "64b000000000000000000001");
  }
  document.cookie = `${TOKEN_COOKIE_KEY}=${encodeURIComponent(token)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
}

export function clearToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(RECRUITER_ID_KEY);
  document.cookie = `${TOKEN_COOKIE_KEY}=; path=/; max-age=0; samesite=lax`;
}

export function getRecruiterId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(RECRUITER_ID_KEY);
}

export function requireRecruiterId(): string {
  const id = getRecruiterId();
  if (!id) {
    throw new Error("Missing recruiter id. Please log in again.");
  }
  return id;
}

export async function login(payload: LoginPayload): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Permanent UX fallback for local demos:
    // if backend is down, seeded recruiter creds still allow entering recruiter UI.
    if (canUseLocalRecruiterDemo(payload)) {
      return DEMO_RECRUITER_TOKEN;
    }
    throw new Error(
      "Auth server is unreachable. Start backend on port 8000 or use demo recruiter credentials.",
    );
  }

  if (!response.ok) {
    const error = (await response.json().catch(() => ({}))) as ApiError;
    const message = formatApiErrorDetail(error.detail, "Login failed");
    throw new Error(message);
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

export function requireToken(): string {
  const token = getToken();
  if (!token) {
    throw new Error("Missing auth token. Please log in again.");
  }
  return token;
}
