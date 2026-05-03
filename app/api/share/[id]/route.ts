import { NextRequest, NextResponse } from "next/server";
import {
  getServerSharedProblem,
  listServerShareAttempts,
} from "@/lib/serverShareStore";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const shared = await getServerSharedProblem(params.id);
  if (!shared) {
    return NextResponse.json({ error: "공유 문제를 찾을 수 없습니다." }, { status: 404 });
  }
  const attempts = await listServerShareAttempts(params.id);
  return NextResponse.json({ shared, attempts });
}
