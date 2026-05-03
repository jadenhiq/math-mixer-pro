"use client";

import { formatSeconds, rankAttempts } from "@/lib/share";
import type { ShareAttempt } from "@/types";

export default function RankTable({
  attempts,
  highlightId,
}: {
  attempts: ShareAttempt[];
  highlightId?: string;
}) {
  const ranked = rankAttempts(attempts);

  if (ranked.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        아직 제출한 학생이 없습니다.
      </div>
    );
  }

  const average =
    ranked.reduce((sum, item) => sum + item.score, 0) / ranked.length;
  const maxScore = ranked[0]?.maxScore ?? 1;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div>
          <div className="text-xs text-slate-500">평균 점수</div>
          <div className="font-semibold">
            {average.toFixed(1)} / {maxScore}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">참여자</div>
          <div className="font-semibold">{ranked.length}명</div>
        </div>
      </div>
      <div className="grid grid-cols-[70px_1fr_90px_100px] gap-2 border-b border-slate-200 px-4 py-3 text-xs font-semibold text-slate-500">
        <span>순위</span>
        <span>이름</span>
        <span>점수</span>
        <span>걸린 시간</span>
      </div>
      <ul>
        {ranked.map((item) => (
          <li
            key={item.id}
            className={`grid grid-cols-[70px_1fr_90px_100px] gap-2 px-4 py-3 text-sm ${
              item.id === highlightId
                ? "bg-emerald-50 text-emerald-900 ring-1 ring-inset ring-emerald-300"
                : "border-b border-slate-100 last:border-b-0"
            }`}
          >
            <span className="font-semibold">{item.rank}위</span>
            <span className="truncate">{item.studentName}</span>
            <span className="font-semibold">
              {item.score}/{item.maxScore}
            </span>
            <span>{formatSeconds(item.seconds)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
