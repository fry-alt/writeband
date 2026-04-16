import { NextResponse } from "next/server";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import {
  type EssayCheckMode,
  essayCheckRequestSchema,
  essayCheckResponseSchema,
} from "@/lib/ielts-schema";

const FREE_REQUEST_LIMIT = 3;
const REQUEST_COOLDOWN_MS = 8_000;

// Module-level memory is enough for a simple single-instance free tier gate.
const requests: Record<
  string,
  {
    count: number;
    lastRequestAt: number;
  }
> = {};

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (!forwardedFor) {
    return "unknown";
  }

  return forwardedFor.split(",")[0]?.trim() || "unknown";
}

function buildInstructions(mode: EssayCheckMode) {
  if (mode === "rewrite-band-8") {
    return [
      "You are an expert IELTS Writing Task 2 tutor and editor.",
      "Rewrite the student's essay to an IELTS Band 8 level while preserving the student's original position and meaning.",
      "Return strict JSON with the fields: band, task, coherence, vocab, grammar, mistakes, improved.",
      "Set band to 8.",
      "Use task, coherence, vocab, and grammar to briefly explain how the Band 8 rewrite improves the original draft.",
      "Use mistakes as a short list of the main issues fixed in the original essay.",
      "Use improved for the full Band 8 rewrite only.",
    ].join(" ");
  }

  return [
    "You are an experienced IELTS Writing Task 2 examiner.",
    "Estimate the student's overall IELTS Writing band score using the official style of scoring.",
    "Be honest, concise, and constructive.",
    "Return strict JSON with the fields: band, task, coherence, vocab, grammar, mistakes, improved.",
    "Use task, coherence, vocab, and grammar for concise criterion-based feedback.",
    "Use mistakes as a short bullet-ready list of the most important issues in the essay.",
    "Use improved for a polished improved version of the essay that keeps the same meaning and position whenever possible.",
    "Use band scores between 0 and 9 and prefer half-band increments when appropriate.",
  ].join(" ");
}

function buildPrompt(essay: string, mode: EssayCheckMode) {
  if (mode === "rewrite-band-8") {
    return [
      "Rewrite this essay to Band 8 level.",
      "Also explain the improvements in the structured fields.",
      "",
      "Essay:",
      essay,
    ].join("\n");
  }

  return [
    "Evaluate the following IELTS Writing Task 2 essay and return the result in the required structured format.",
    "",
    "Essay:",
    essay,
  ].join("\n");
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY. Add it to your .env.local file." },
        { status: 500 },
      );
    }

    const ip = getClientIp(request);
    const now = Date.now();
    const requestEntry = requests[ip] ?? { count: 0, lastRequestAt: 0 };

    if (requestEntry.count >= FREE_REQUEST_LIMIT) {
      return NextResponse.json({ error: "Free limit reached" }, { status: 429 });
    }

    if (
      requestEntry.lastRequestAt > 0 &&
      now - requestEntry.lastRequestAt < REQUEST_COOLDOWN_MS
    ) {
      const remainingSeconds = Math.ceil(
        (REQUEST_COOLDOWN_MS - (now - requestEntry.lastRequestAt)) / 1000,
      );

      return NextResponse.json(
        {
          error: `Please wait ${remainingSeconds} seconds before trying again.`,
        },
        { status: 429 },
      );
    }

    // Start the cooldown window immediately so repeated spam is throttled.
    requests[ip] = {
      ...requestEntry,
      lastRequestAt: now,
    };

    const json = await request.json();
    const parsedBody = essayCheckRequestSchema.safeParse(json);

    if (!parsedBody.success) {
      return NextResponse.json(
        { error: parsedBody.error.issues[0]?.message ?? "Invalid essay input." },
        { status: 400 },
      );
    }

    const mode = parsedBody.data.mode ?? "check";

    // Only successful, validated requests consume one free usage slot.
    requests[ip] = {
      count: requestEntry.count + 1,
      lastRequestAt: now,
    };

    const client = new OpenAI({ apiKey });
    const response = await client.responses.parse({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      instructions: buildInstructions(mode),
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildPrompt(parsedBody.data.essay, mode),
            },
          ],
        },
      ],
      text: {
        format: zodTextFormat(essayCheckResponseSchema, "ielts_writing_check"),
        verbosity: "medium",
      },
      max_output_tokens: 1400,
      store: false,
      temperature: 0.4,
    });

    if (!response.output_parsed) {
      return NextResponse.json(
        { error: "The model did not return a structured result." },
        { status: 502 },
      );
    }

    return NextResponse.json(response.output_parsed);
  } catch (error) {
    console.error("IELTS checker error:", error);

    return NextResponse.json(
      { error: "Unable to check the essay right now. Please try again." },
      { status: 500 },
    );
  }
}
