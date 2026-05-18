import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const candidateToken = request.cookies.get("candidate_jwt")?.value;
  const recruiterToken = request.cookies.get("recruiter_jwt")?.value;

  const isCandidateArea = pathname === "/candidate" || pathname.startsWith("/candidate/");
  const isCandidateLogin = pathname === "/candidate/login";
  const isCandidateRegister = pathname === "/candidate/register";
  const candidatePublic = isCandidateLogin || isCandidateRegister;

  const isRecruiterLogin = pathname === "/login";
  const isRecruiterArea =
    pathname === "/recruiter" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/recruiter/") ||
    pathname.startsWith("/jobs/create") ||
    pathname.startsWith("/applications") ||
    pathname.startsWith("/candidates") ||
    pathname.startsWith("/analytics");

  if (isCandidateArea) {
    if (candidatePublic && candidateToken) {
      return NextResponse.redirect(new URL("/candidate", request.url));
    }
    // Keep candidate routes accessible for demo mode/fallback data.
    // Page-level logic will still use real session when available.
    return NextResponse.next();
  }

  if (isRecruiterLogin) {
    if (recruiterToken) {
      return NextResponse.redirect(new URL("/recruiter", request.url));
    }
    return NextResponse.next();
  }

  if (isRecruiterArea && !recruiterToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/candidate",
    "/candidate/:path*",
    "/recruiter",
    "/dashboard/:path*",
    "/recruiter/:path*",
    "/jobs/create/:path*",
    "/applications/:path*",
    "/candidates/:path*",
    "/analytics/:path*",
  ],
};
