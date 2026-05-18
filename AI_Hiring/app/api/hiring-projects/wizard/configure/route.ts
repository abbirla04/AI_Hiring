import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";
import { configureHiringProject } from "@/lib/server/services/hiringProjectsService";

type ConfigureBody = {
  projectId: string;
  cvEvaluationEnabled: boolean;
  aiInterviewEnabled: boolean;
  interviewSetType?: "from_job_description" | "from_scratch" | "use_existing" | "duplicate_existing";
  interviewSetSourceId?: string;
};

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "recruiter") {
      return NextResponse.json({ error: "Only recruiters can configure hiring projects" }, { status: 403 });
    }

    const body = (await req.json()) as Partial<ConfigureBody>;
    if (!body.projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }
    if (typeof body.cvEvaluationEnabled !== "boolean" || typeof body.aiInterviewEnabled !== "boolean") {
      return NextResponse.json(
        { error: "cvEvaluationEnabled and aiInterviewEnabled must be boolean values" },
        { status: 400 },
      );
    }

    const result = await configureHiringProject({
      recruiterId: user.id,
      projectId: body.projectId,
      cvEvaluationEnabled: body.cvEvaluationEnabled,
      aiInterviewEnabled: body.aiInterviewEnabled,
      interviewSetType: body.interviewSetType,
      interviewSetSourceId: body.interviewSetSourceId,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message = (err as Error).message || "Failed to configure hiring project";
    console.error("POST /api/hiring-projects/wizard/configure failed:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
