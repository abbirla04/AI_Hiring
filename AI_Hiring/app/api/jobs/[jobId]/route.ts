import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";
import { deleteJobByRecruiter } from "@/lib/server/services/jobsService";

type Params = { params: { jobId: string } };

export async function DELETE(req: Request, { params }: Params) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "recruiter") {
      return NextResponse.json({ error: "Only recruiters can delete hiring projects" }, { status: 403 });
    }

    const routeJobId = params?.jobId;
    const urlSegments = new URL(req.url).pathname.split("/").filter(Boolean);
    const fallbackJobId = urlSegments[urlSegments.length - 1];
    const jobId = routeJobId || fallbackJobId || "";
    if (!jobId || jobId === "jobs") {
      return NextResponse.json({ error: "Invalid jobId" }, { status: 400 });
    }
    await deleteJobByRecruiter(jobId, user.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = (err as Error).message || "Failed to delete hiring project";
    console.error("DELETE /api/jobs/[jobId] failed:", err);
    if (message === "Invalid jobId" || message === "Invalid recruiterId") {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    if (message === "Hiring project not found") {
      return NextResponse.json({ error: message }, { status: 404 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
