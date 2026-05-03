"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RankTable from "@/components/RankTable";
import type { ShareAttempt, SharedProblem } from "@/types";

export default function ShareRankClient({ shareId }: { shareId: string }) {
  const [shared, setShared] = useState<SharedProblem | null | "missing">(null);
  const [attempts, setAttempts] = useState<ShareAttempt[]>([]);

  useEffect(() => {
    fetch(`/api/share/${shareId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setShared("missing");
          return;
        }
        setShared(data.shared);
        setAttempts(data.attempts ?? []);
      })
      .catch(() => setShared("missing"));
  }, [shareId]);

  if (shared === null) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10 text-center text-slate-500">
        불러오는 중...
      </main>
    );
  }

  if (shared === "missing") {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10 text-center">
        <h1 className="text-xl font-semibold">랭킹을 찾을 수 없습니다.</h1>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500">공유 랭킹</div>
          <h1 className="text-2xl font-bold">{shared.title}</h1>
        </div>
        <Link
          href={`/share/${shareId}`}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
        >
          문제로 돌아가기
        </Link>
      </div>
      <RankTable attempts={attempts} />
    </main>
  );
}
