import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";
import { createJob, listJobs, listJobsByRecruiter } from "@/lib/server/services/jobsService";

type CreateJobBody = {
  title: string;
  description: string;
  skillsRequired?: string[];
  location?: string;
  salary?: string;
  companyName: string;
};

export async function GET(req: Request) {
  try {
    const user = getAuthUser(req);
    const jobs = user?.role === "recruiter" ? await listJobsByRecruiter(user.id) : await listJobs();
    return NextResponse.json({ jobs });
  } catch (err) {
    console.error("GET /api/jobs failed:", err);
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "recruiter") {
      return NextResponse.json({ error: "Only recruiters can create jobs" }, { status: 403 });
    }

    const body = (await req.json()) as Partial<CreateJobBody>;
    if (!body.title?.trim() || !body.description?.trim() || !body.companyName?.trim()) {
      return NextResponse.json(
        { error: "title, description, and companyName are required" },
        { status: 400 },
      );
    }

    const job = await createJob({
      title: body.title,
      description: body.description,
      skillsRequired: Array.isArray(body.skillsRequired) ? body.skillsRequired : [],
      location: body.location,
      salary: body.salary,
      companyName: body.companyName,
      recruiterId: user.id,
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (err) {
    console.error("POST /api/jobs failed:", err);
    return NextResponse.json({ error: (err as Error).message || "Failed to create job" }, { status: 500 });
  }
}
