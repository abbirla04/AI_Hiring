import { NextResponse } from "next/server";

const GROQ_TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const MODEL = "whisper-large-v3";

type GroqTranscriptionResponse = {
  text?: string;
};

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not configured" },
        { status: 500 },
      );
    }

    const formData = await req.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: "audio file is required" },
        { status: 400 },
      );
    }

    const upstreamForm = new FormData();
    upstreamForm.append("model", MODEL);
    upstreamForm.append("file", audio, audio.name || "recording.webm");

    const groqRes = await fetch(GROQ_TRANSCRIBE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: upstreamForm,
    });

    if (!groqRes.ok) {
      const text = await groqRes.text().catch(() => "");
      console.error("Groq transcription error:", groqRes.status, text);
      return NextResponse.json(
        { error: "Failed to transcribe audio" },
        { status: 502 },
      );
    }

    const data = (await groqRes.json()) as GroqTranscriptionResponse;
    const transcript = (data.text ?? "").trim();

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcription returned empty text" },
        { status: 502 },
      );
    }

    return NextResponse.json({ transcript });
  } catch (err) {
    console.error("Transcribe route error:", err);
    return NextResponse.json(
      { error: "Unexpected error while transcribing audio" },
      { status: 500 },
    );
  }
}
