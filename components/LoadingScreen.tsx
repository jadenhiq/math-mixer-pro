"use client";

import { useEffect, useState } from "react";

const FACTS = [
  "0은 인도 수학자들이 개념으로 발전시켰어요.",
  "π(원주율)는 소수점 아래가 무한히 반복되지 않는 무리수입니다.",
  "'수학(數學)'이라는 단어는 원래 '수를 세는 배움'이란 뜻이에요.",
  "피보나치 수열은 해바라기, 솔방울에서도 발견됩니다.",
  "삼각형 내각의 합이 180°인 건 평면에서만 성립해요. 지구본 위에선 달라요.",
  "4색 정리: 어떤 지도도 4가지 색이면 인접국을 구분해 칠할 수 있어요.",
  "소수(素數)는 무한히 많다는 걸 유클리드가 증명했어요.",
  "황금비 φ ≈ 1.618. 건축과 미술에서 자주 등장합니다.",
  "1 + 2 + 3 + ... + 100 = 5050. 어린 가우스가 30초 만에 풀었다고 해요.",
  "0.999... 는 정확히 1과 같은 수입니다.",
];

export default function LoadingScreen({
  stage,
}: {
  stage: "topics" | "problem" | "image";
}) {
  const [fact, setFact] = useState(FACTS[0]);
  const [progress, setProgress] = useState(5);

  useEffect(() => {
    setFact(FACTS[Math.floor(Math.random() * FACTS.length)]);
    const rotate = setInterval(() => {
      setFact(FACTS[Math.floor(Math.random() * FACTS.length)]);
    }, 4500);
    return () => clearInterval(rotate);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setProgress((p) => (p < 92 ? p + Math.random() * 4 : p));
    }, 400);
    return () => clearInterval(t);
  }, []);

  const label =
    stage === "topics"
      ? "융합 주제를 구상하는 중..."
      : stage === "problem"
      ? "문제와 해설을 작성하는 중..."
      : "삽화를 생성하는 중... (15~20초 소요)";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-10 text-center">
      <div className="text-sm text-slate-500 mb-2">{label}</div>
      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mb-6">
        <div
          className="h-full bg-brand-600 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="text-xs uppercase tracking-wide text-brand-600 font-semibold mb-1">
        수학 상식
      </div>
      <div className="text-slate-700 text-sm">{fact}</div>
    </div>
  );
}
