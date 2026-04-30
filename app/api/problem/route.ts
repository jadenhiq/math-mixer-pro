import { NextRequest, NextResponse } from "next/server";
import { extractJson, generateGeminiText } from "@/lib/gemini";
import { buildProblemPrompt } from "@/lib/prompts";
import type { ConditionInput, ProblemText, Topic } from "@/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-gemini-key");
    const model = req.headers.get("x-text-model") || "gemini-3.1-pro-preview";
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API 키가 설정되지 않았습니다." },
        { status: 400 }
      );
    }

    const body = (await req.json()) as {
      condition: ConditionInput;
      topic: Topic;
    };
    if (!body?.condition || !body?.topic) {
      return NextResponse.json(
        { error: "condition 또는 topic이 비어 있습니다." },
        { status: 400 }
      );
    }

    const raw = await generateGeminiText({
      apiKey,
      model,
      prompt: buildProblemPrompt(body.condition, body.topic),
      maxOutputTokens: 16000,
      json: true,
    });

    const parsed = extractJson<ProblemText>(raw);
    for (const k of ["passage", "question", "answer", "explanation", "imagePrompt"] as const) {
      if (typeof parsed[k] !== "string" || !parsed[k].trim()) {
        return NextResponse.json(
          { error: `응답에 ${k} 필드가 없습니다.` },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({ problem: parsed });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[/api/problem] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
