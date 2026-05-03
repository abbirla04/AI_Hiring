import { NextResponse } from "next/server";
import { connectMongoose } from "@/lib/db/mongoose";
import InterviewAnswer from "@/models/InterviewAnswer";

type SaveBody = {
  candidateId: string;
  jobId: string;
  question: string;
  transcript: string;
  score: number;
  communication: number;
  technicalKnowledge: number;
  confidence: number;
  feedback: string;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function validate(body: Partial<SaveBody>): string | null {
  if (!isNonEmptyString(body.candidateId)) return "candidateId is required";
  if (!isNonEmptyString(body.jobId)) return "jobId is required";
  if (!isNonEmptyString(body.question)) return "question is required";
  if (!isNonEmptyString(body.transcript)) return "transcript is required";
  if (!isFiniteNumber(body.score)) return "score is required";
  if (!isFiniteNumber(body.communication)) return "communication is required";
  if (!isFiniteNumber(body.technicalKnowledge)) return "technicalKnowledge is required";
  if (!isFiniteNumber(body.confidence)) return "confidence is required";
  if (!isNonEmptyString(body.feedback)) return "feedback is required";
  return null;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<SaveBody>;
    const error = validate(body);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }

    await connectMongoose();

    await InterviewAnswer.create({
      candidate_id: body.candidateId!.trim(),
      job_id: body.jobId!.trim(),
      question: body.question!.trim(),
      transcript: body.transcript!.trim(),
      score: body.score!,
      communication: body.communication!,
      technical_knowledge: body.technicalKnowledge!,
      confidence: body.confidence!,
      feedback: body.feedback!.trim(),
      created_at: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Interview save route error:", err);
    return NextResponse.json(
      { error: "Failed to save interview result" },
      { status: 500 },
    );
  }
}
