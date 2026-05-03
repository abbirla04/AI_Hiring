import { NextResponse } from "next/server";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

type Body = {
  question: string;
  transcript: string;
};

type Evaluation = {
  score: number;
  communication: number;
  technicalKnowledge: number;
  confidence: number;
  feedback: string;
};

function parseJsonObjectFromText(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    // Some models wrap JSON with extra text; try extracting first JSON object.
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      const slice = trimmed.slice(start, end + 1);
      try {
        return JSON.parse(slice) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function toNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function normalizeEvaluation(raw: Record<string, unknown>): Evaluation | null {
  const score = toNumber(raw.score);
  const communication = toNumber(raw.communication);
  const technicalKnowledge = toNumber(raw.technicalKnowledge);
  const confidence = toNumber(raw.confidence);
  const feedback = typeof raw.feedback === "string" ? raw.feedback.trim() : "";

  if (
    score == null ||
    communication == null ||
    technicalKnowledge == null ||
    confidence == null ||
    !feedback
  ) {
    return null;
  }

  const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(n * 10) / 10));

  return {
    score: clamp(score),
    communication: clamp(communication),
    technicalKnowledge: clamp(technicalKnowledge),
    confidence: clamp(confidence),
    feedback,
  };
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured" },
        { status: 500 },
      );
    }

    const body = (await req.json()) as Partial<Body>;
    const question = body.question?.trim();
    const transcript = body.transcript?.trim();

    if (!question) {
      return NextResponse.json(
        { error: "question is required" },
        { status: 400 },
      );
    }

    if (!transcript) {
      return NextResponse.json(
        { error: "transcript is required" },
        { status: 400 },
      );
    }

    const prompt = `You are an AI technical interviewer.

Evaluate the following candidate answer.

Question:
${question}

Candidate Answer:
${transcript}

Score the answer from 1â€“10 for:
- communication
- technical knowledge
- confidence

Return JSON only with:
{
  "score": number,
  "communication": number,
  "technicalKnowledge": number,
  "confidence": number,
  "feedback": string
}`;

    const groqRes = await fetch(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: 400,
        messages: [
          {
            role: "system",
            content:
              "You are a strict interviewer. Return valid JSON only. No markdown, no extra text.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!groqRes.ok) {
      const text = await groqRes.text().catch(() => "");
      console.error("Groq evaluate error:", groqRes.status, text);
      return NextResponse.json(
        { error: "Failed to evaluate answer" },
        { status: 502 },
      );
    }

    const data = (await groqRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };

    const content = data.choices?.[0]?.message?.content ?? "";
    const raw = parseJsonObjectFromText(content);
    if (!raw) {
      return NextResponse.json(
        { error: "Could not parse evaluation JSON from model response" },
        { status: 502 },
      );
    }

    const evaluation = normalizeEvaluation(raw);
    if (!evaluation) {
      return NextResponse.json(
        { error: "Evaluation JSON missing required fields" },
        { status: 502 },
      );
    }

    return NextResponse.json(evaluation);
  } catch (err) {
    console.error("Evaluate route error:", err);
    return NextResponse.json(
      { error: "Unexpected error evaluating answer" },
      { status: 500 },
    );
  }
}

