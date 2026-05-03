import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";
import {
  computeDashboardStats,
  createApplication,
  listCandidateApplications,
  listRecruiterJobApplications,
} from "@/lib/server/services/applicationsService";

type ApplicationBody = {
  jobId: string;
  candidateName?: string;
  candidateEmail?: string;
};

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "candidate") {
      return NextResponse.json({ error: "Only candidates can apply to jobs" }, { status: 403 });
    }

    const body = (await req.json()) as Partial<ApplicationBody>;
    if (!body.jobId?.trim()) {
      return NextResponse.json({ error: "jobId is required" }, { status: 400 });
    }

    const application = await createApplication({
      jobId: body.jobId,
      candidateId: user.id,
      candidateName: body.candidateName,
      candidateEmail: body.candidateEmail,
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    const message = (err as Error).message;
    if (message === "Already applied") {
      return NextResponse.json({ error: "You already applied to this job" }, { status: 409 });
    }
    if (message === "Job not found") {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    console.error("POST /api/applications failed:", err);
    return NextResponse.json({ error: message || "Failed to apply to job" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();

    const url = new URL(req.url);
    const candidateId = url.searchParams.get("candidateId")?.trim();
    const jobId = url.searchParams.get("jobId")?.trim();

    if (!candidateId && !jobId) {
      return NextResponse.json(
        { error: "candidateId or jobId query param is required" },
        { status: 400 },
      );
    }

    if (candidateId) {
      if (user.role !== "candidate" || user.id !== candidateId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const applications = await listCandidateApplications(candidateId);
      const stats = computeDashboardStats(applications);
      return NextResponse.json({ applications, stats });
    }

    if (user.role !== "recruiter" || !jobId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const applications = await listRecruiterJobApplications(jobId, user.id);
    return NextResponse.json({ applications });
  } catch (err) {
    const message = (err as Error).message;
    console.error("GET /api/applications failed:", err);
    return NextResponse.json({ error: message || "Failed to fetch applications" }, { status: 500 });
  }
}
