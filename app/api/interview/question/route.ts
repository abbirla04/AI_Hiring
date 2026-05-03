import { NextResponse } from "next/server";

const MODEL = "llama-3.3-70b-versatile";

type Body = {
  jobRole: string;
};

export async function POST(req: Request) {
  try {
    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured" },
        { status: 500 },
      );
    }

    const body = (await req.json()) as Partial<Body>;
    const jobRole = body.jobRole;

    if (!jobRole || typeof jobRole !== "string") {
      return NextResponse.json(
        { error: "jobRole is required and must be a string" },
        { status: 400 },
      );
    }

    const prompt =
      "You are an AI interviewer. Ask one interview question for the given job role.";

    // Groq supports the OpenAI-compatible chat/completions endpoint.
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        max_tokens: 150,
        messages: [
          { role: "system", content: prompt },
          {
            role: "user",
            content: `Job role: ${jobRole}. Ask exactly one interview question.`,
          },
        ],
      }),
    });

    if (!groqRes.ok) {
      const text = await groqRes.text().catch(() => "");
      console.error("Groq question generation failed:", groqRes.status, text);
      return NextResponse.json(
        { error: "Failed to generate interview question" },
        { status: 502 },
      );
    }

    const data = (await groqRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };

    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return NextResponse.json(
        { error: "Groq returned an empty question" },
        { status: 502 },
      );
    }

    // Normalize some models that return quoted questions.
    const question = content.replace(/^["â€œ]+|["â€]+$/g, "").trim();

    return NextResponse.json({ question });
  } catch (err) {
    console.error("Interview question route error:", err);
    return NextResponse.json(
      { error: "Unexpected error generating interview question" },
      { status: 500 },
    );
  }
}

