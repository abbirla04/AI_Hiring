import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";
import { listRecruiterHiringProjects } from "@/lib/server/services/hiringProjectsService";

export async function GET(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "recruiter") {
      return NextResponse.json({ error: "Only recruiters can access hiring projects" }, { status: 403 });
    }
    const projects = await listRecruiterHiringProjects(user.id);
    return NextResponse.json({ projects });
  } catch (err) {
    console.error("GET /api/hiring-projects failed:", err);
    return NextResponse.json({ error: "Failed to fetch hiring projects" }, { status: 500 });
  }
}
