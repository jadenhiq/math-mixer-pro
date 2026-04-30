import { NextRequest, NextResponse } from "next/server";
import { extractJson, generateGeminiText } from "@/lib/gemini";
import { buildGradeTopicPrompt, buildTopicPrompt } from "@/lib/prompts";
import type { ConditionInput, Topic } from "@/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-gemini-key");
    const model = req.headers.get("x-text-model") || "gemini-3.1-pro-preview";
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API 키가 설정되지 않았습니다. 우측 상단 설정을 확인하세요." },
        { status: 400 }
      );
    }

    const body = (await req.json()) as {
      condition: ConditionInput;
      existingTitles?: string[];
    };
    const cond = body?.condition;
    if (!cond?.grade) {
      return NextResponse.json(
        { error: "학년이 비어 있습니다." },
        { status: 400 }
      );
    }

    const exclude = Array.isArray(body.existingTitles)
      ? body.existingTitles.filter((t) => typeof t === "string" && t.trim()).slice(0, 60)
      : [];
    const gradeOnly = !cond.concept?.trim();
    const prompt = gradeOnly
      ? buildGradeTopicPrompt(cond.grade, cond.difficulty, exclude)
      : buildTopicPrompt(cond);

    const raw = await generateGeminiText({
      apiKey,
      model,
      prompt,
      // gemini-3-pro-preview counts thinking tokens against this budget, so
      // set it high enough that both reasoning and the final JSON fit.
      maxOutputTokens: 12000,
      json: true,
    });

    const parsed = extractJson<{ topics: Topic[] }>(raw);
    if (!Array.isArray(parsed.topics) || parsed.topics.length === 0) {
      return NextResponse.json(
        { error: "모델 응답에서 주제를 파싱하지 못했습니다." },
        { status: 502 }
      );
    }
    return NextResponse.json({ topics: parsed.topics, gradeOnly });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[/api/topics] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
