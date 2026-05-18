import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";
import { initializeHiringProject } from "@/lib/server/services/hiringProjectsService";

type InitializeBody =
  | {
      mode: "job_description";
      projectName?: string;
      visibleJobTitle?: string;
      jobDescriptionText: string;
      jobDescriptionFileName?: string;
    }
  | {
      mode: "job_title";
      projectName?: string;
      visibleJobTitle?: string;
      jobTitle: string;
      department?: string;
      location?: string;
      employmentType?: string;
    }
  | {
      mode: "duplicate_existing";
      sourceProjectId: string;
      newProjectName: string;
    };

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "recruiter") {
      return NextResponse.json({ error: "Only recruiters can initialize hiring projects" }, { status: 403 });
    }

    const body = (await req.json()) as Partial<InitializeBody>;
    if (!body.mode) {
      return NextResponse.json({ error: "mode is required" }, { status: 400 });
    }

    const result = await initializeHiringProject({ ...(body as InitializeBody), recruiterId: user.id });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message = (err as Error).message || "Failed to initialize hiring project";
    console.error("POST /api/hiring-projects/wizard/initialize failed:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
