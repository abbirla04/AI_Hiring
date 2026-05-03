import { NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/server/auth/requireAuthUser";

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

export async function POST(req: Request) {
  try {
    const user = getAuthUser(req);
    if (!user) return unauthorized();
    if (user.role !== "recruiter") {
      return NextResponse.json({ error: "Only recruiters can upload job descriptions" }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Unsupported file format" }, { status: 400 });
    }

    let extractedText = "";
    if (file.type === "text/plain") {
      extractedText = (await file.text()).slice(0, 30000);
    }

    return NextResponse.json({
      fileName: file.name,
      mimeType: file.type,
      size: file.size,
      extractedText,
    });
  } catch (err) {
    console.error("POST /api/hiring-projects/wizard/upload-jd failed:", err);
    return NextResponse.json({ error: "Failed to process JD file" }, { status: 500 });
  }
}
