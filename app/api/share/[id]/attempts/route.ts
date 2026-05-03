import { NextRequest, NextResponse } from "next/server";
import { gradeAnswer } from "@/lib/share";
import {
  addServerShareAttempt,
  getServerSharedProblem,
  listServerShareAttempts,
} from "@/lib/serverShareStore";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const attempts = await listServerShareAttempts(params.id);
  return NextResponse.json({ attempts });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const shared = await getServerSharedProblem(params.id);
    if (!shared) {
      return NextResponse.json(
        { error: "공유 문제를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const body = (await req.json()) as {
      studentName: string;
      answer: string;
      seconds: number;
    };
    if (!body?.studentName?.trim() || !body?.answer?.trim()) {
      return NextResponse.json(
        { error: "이름과 답을 모두 입력하세요." },
        { status: 400 }
      );
    }

    const isCorrect = gradeAnswer(body.answer, shared.problem.answer);
    const attempt = await addServerShareAttempt({
      shareId: params.id,
      studentName: body.studentName.trim(),
      answer: body.answer.trim(),
      isCorrect,
      score: isCorrect ? 1 : 0,
      maxScore: 1,
      seconds: Math.max(1, Math.floor(Number(body.seconds) || 1)),
    });
    const attempts = await listServerShareAttempts(params.id);
    return NextResponse.json({ attempt, attempts });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
