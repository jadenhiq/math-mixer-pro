import { NextRequest, NextResponse } from "next/server";
import { createServerSharedProblem } from "@/lib/serverShareStore";
import type { ConditionInput, ProblemText, Topic } from "@/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      title: string;
      condition: ConditionInput;
      topic: Topic;
      problem: ProblemText;
      imageData: string | null;
      sourceProblemId?: string | null;
    };

    if (!body?.title || !body?.condition || !body?.topic || !body?.problem) {
      return NextResponse.json(
        { error: "공유할 문제 정보가 부족합니다." },
        { status: 400 }
      );
    }

    const shared = await createServerSharedProblem({
      title: body.title,
      condition: body.condition,
      topic: body.topic,
      problem: body.problem,
      imageData: body.imageData ?? null,
      sourceProblemId: body.sourceProblemId ?? null,
    });

    return NextResponse.json({ shared });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
