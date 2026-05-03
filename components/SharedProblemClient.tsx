"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import MathText from "@/components/MathText";
import RankTable from "@/components/RankTable";
import { formatSeconds } from "@/lib/share";
import type { ShareAttempt, SharedProblem } from "@/types";

export default function SharedProblemClient({ shareId }: { shareId: string }) {
  const [shared, setShared] = useState<SharedProblem | null | "missing">(null);
  const [attempts, setAttempts] = useState<ShareAttempt[]>([]);
  const [studentName, setStudentName] = useState("");
  const [answer, setAnswer] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [submitted, setSubmitted] = useState<ShareAttempt | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shareId]);

  const elapsed = useMemo(
    () => (submitted ? submitted.seconds : Math.floor((Date.now() - startedAt) / 1000)),
    [startedAt, submitted]
  );

  async function submit() {
    if (!shared || shared === "missing") return;
    if (!studentName.trim()) {
      setError("이름을 입력하세요.");
      return;
    }
    if (!answer.trim()) {
      setError("답을 입력하세요.");
      return;
    }
    const res = await fetch(`/api/share/${shareId}/attempts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        studentName: studentName.trim(),
        answer: answer.trim(),
        seconds: Math.max(1, Math.floor((Date.now() - startedAt) / 1000)),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "제출에 실패했습니다.");
      return;
    }
    const attempt = data.attempt as ShareAttempt;
    setSubmitted(attempt);
    setAttempts(data.attempts ?? []);
    setError(null);
  }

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
        <h1 className="text-xl font-semibold">공유 문제를 찾을 수 없습니다.</h1>
        <p className="mt-2 text-sm text-slate-500">
          이 브라우저에 저장된 공유 데이터가 없거나 링크가 만료되었습니다.
        </p>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500">
            {shared.condition.grade} · {shared.condition.concept}
          </div>
          <h1 className="text-2xl font-bold">{shared.title}</h1>
        </div>
        <Link
          href={`/share/${shareId}/rank`}
          className="rounded-lg border border-emerald-300 px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-50"
        >
          랭킹 보기
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          {shared.imageData && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shared.imageData}
              alt="문제 삽화"
              className="mb-5 aspect-video w-full rounded-xl object-cover"
            />
          )}
          <div className="space-y-5">
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">지문</div>
              <MathText className="block leading-relaxed text-slate-800">
                {shared.problem.passage}
              </MathText>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">문제</div>
              <MathText className="block leading-relaxed font-medium text-slate-900">
                {shared.problem.question}
              </MathText>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5">
            {!submitted ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2">
                  <input
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="이름"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void submit()}
                    placeholder="정답을 입력하세요"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                {error && <div className="text-xs text-rose-600">{error}</div>}
                <button
                  type="button"
                  onClick={submit}
                  className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
                >
                  제출하기
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">내 점수</div>
                    <div className="text-xl font-bold">
                      {submitted.score}/{submitted.maxScore}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">걸린 시간</div>
                    <div className="font-semibold">{formatSeconds(submitted.seconds)}</div>
                  </div>
                </div>
                <div className="mt-4 text-sm">
                  <div className={submitted.isCorrect ? "text-emerald-700" : "text-rose-700"}>
                    {submitted.isCorrect ? "정답입니다." : "오답입니다."}
                  </div>
                  <div className="mt-2 text-slate-600">
                    정답:{" "}
                    <MathText className="font-medium text-slate-900">
                      {shared.problem.answer}
                    </MathText>
                  </div>
                  <MathText className="mt-2 block text-slate-700 leading-relaxed">
                    {shared.problem.explanation}
                  </MathText>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">진행 시간</div>
                <div className="font-semibold">{formatSeconds(elapsed)}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">참여자</div>
                <div className="font-semibold">{attempts.length}명</div>
              </div>
            </div>
          </div>
          <RankTable attempts={attempts} highlightId={submitted?.id} />
        </section>
      </div>
    </main>
  );
}
