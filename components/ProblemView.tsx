"use client";

import { useState } from "react";
import MathText from "@/components/MathText";
import type { ConditionInput, ProblemText, Topic } from "@/types";
import { DIFFICULTY_LABEL } from "@/types";

export default function ProblemView({
  variant = "generate",
  condition,
  topic,
  problem,
  onProblemChange,
  imageData,
  imageLoading,
  onRegenerateImage,
  onSave,
  onShare,
  onReset,
  saveLabel,
  extraHeaderActions,
}: {
  variant?: "generate" | "view";
  condition: ConditionInput;
  topic: Topic;
  problem: ProblemText;
  onProblemChange: (p: ProblemText) => void;
  imageData: string | null;
  imageLoading: boolean;
  onRegenerateImage?: () => void;
  onSave: () => void;
  onShare?: () => void;
  onReset?: () => void;
  saveLabel?: string;
  extraHeaderActions?: React.ReactNode;
}) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [editing, setEditing] = useState(false);

  function update<K extends keyof ProblemText>(k: K, v: ProblemText[K]) {
    onProblemChange({ ...problem, [k]: v });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 no-print">
        <div>
          <div className="text-xs text-slate-500">
            {condition.grade} · {condition.concept} · {DIFFICULTY_LABEL[condition.difficulty]}
          </div>
          <h2 className="text-lg font-semibold mt-0.5">{topic.title}</h2>
        </div>
        <div className="flex gap-2">
          {extraHeaderActions}
          <button
            onClick={() => setEditing((v) => !v)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50"
          >
            {editing ? "편집 완료" : "텍스트 편집"}
          </button>
          {onReset && (
            <button
              onClick={onReset}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50"
            >
              새로 만들기
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-5">
        <div className="space-y-2">
          <div className="aspect-square bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center">
            {imageLoading ? (
              <div className="text-sm text-slate-500">삽화 생성 중...</div>
            ) : imageData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageData}
                alt="문제 삽화"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-sm text-slate-400 text-center px-4">
                삽화가 아직 생성되지 않았습니다.
                <br />
                (Gemini API 키를 설정하면 자동 생성됩니다)
              </div>
            )}
          </div>
          {onRegenerateImage && (
            <button
              onClick={onRegenerateImage}
              disabled={imageLoading}
              className="w-full text-xs py-2 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 no-print"
            >
              ↻ 이미지만 다시 생성
            </button>
          )}
        </div>

        <div className="space-y-5">
          <Section title="지문">
            {editing ? (
              <textarea
                value={problem.passage}
                onChange={(e) => update("passage", e.target.value)}
                className="w-full min-h-[120px] rounded-lg border border-slate-300 p-3 text-sm"
              />
            ) : (
              <MathText className="block text-slate-800 leading-relaxed">
                {problem.passage}
              </MathText>
            )}
          </Section>

          <Section title="문제">
            {editing ? (
              <textarea
                value={problem.question}
                onChange={(e) => update("question", e.target.value)}
                className="w-full min-h-[80px] rounded-lg border border-slate-300 p-3 text-sm"
              />
            ) : (
              <MathText className="block text-slate-800 leading-relaxed font-medium">
                {problem.question}
              </MathText>
            )}
          </Section>

          <div className="border-t border-slate-200 pt-4">
            <button
              onClick={() => setShowAnswer((v) => !v)}
              className="text-sm font-medium text-brand-600 hover:text-brand-700 no-print"
            >
              {showAnswer ? "▲ 정답 · 해설 숨기기" : "▼ 정답 · 해설 보기"}
            </button>
            {(showAnswer || typeof window === "undefined") && (
              <div className="mt-3 space-y-4">
                <Section title="정답">
                  {editing ? (
                    <input
                      value={problem.answer}
                      onChange={(e) => update("answer", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  ) : (
                    <MathText className="block text-slate-800 font-medium">
                      {problem.answer}
                    </MathText>
                  )}
                </Section>
                <Section title="해설">
                  {editing ? (
                    <textarea
                      value={problem.explanation}
                      onChange={(e) => update("explanation", e.target.value)}
                      className="w-full min-h-[120px] rounded-lg border border-slate-300 p-3 text-sm"
                    />
                  ) : (
                    <MathText className="block text-slate-800 leading-relaxed">
                      {problem.explanation}
                    </MathText>
                  )}
                </Section>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2 no-print">
        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-lg text-sm border border-slate-300 hover:bg-slate-50"
        >
          PDF / 인쇄
        </button>
        {onShare && (
          <button
            onClick={onShare}
            className="px-4 py-2 rounded-lg text-sm border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
          >
            학생 공유
          </button>
        )}
        <button
          onClick={onSave}
          className="px-4 py-2 rounded-lg text-sm bg-brand-600 text-white hover:bg-brand-700"
        >
          {saveLabel ?? (variant === "view" ? "변경사항 저장" : "보관함에 저장")}
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
        {title}
      </div>
      {children}
    </div>
  );
}
