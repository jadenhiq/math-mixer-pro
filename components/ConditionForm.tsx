"use client";

import { useEffect, useState } from "react";
import { topicKey } from "@/lib/generatedTopics";
import type { ConditionInput, Difficulty, Topic } from "@/types";
import { DIFFICULTY_LABEL } from "@/types";

const GRADES = [
  "초1", "초2", "초3", "초4", "초5", "초6",
  "중1", "중2", "중3",
  "고1", "고2", "고3",
];

const DIFFICULTIES: Difficulty[] = ["basic", "applied", "advanced"];

export default function ConditionForm({
  value,
  onChange,
  onSubmit,
  onPickGradeTopic,
  onRegenerateGradeTopics,
  onDeleteGradeTopic,
  loading,
  gradeTopics,
  gradeTopicsLoading,
  gradeTopicsError,
  generatedTopicKeys,
}: {
  value: ConditionInput;
  onChange: (v: ConditionInput) => void;
  onSubmit: () => void;
  onPickGradeTopic: (t: Topic) => void;
  onRegenerateGradeTopics: () => void;
  onDeleteGradeTopic: (id: string) => void;
  loading: boolean;
  gradeTopics: Topic[];
  gradeTopicsLoading: boolean;
  gradeTopicsError: string | null;
  generatedTopicKeys: string[];
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
      <div>
        <div className="text-sm font-medium text-slate-700 mb-2">대상 학년</div>
        <div className="flex flex-wrap gap-2">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChange({ ...value, grade: g })}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                value.grade === g
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-slate-700 border-slate-300 hover:border-brand-500"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 mt-2">
          학년을 처음 누르면 해당 학년의 추천 주제를 자동으로 불러옵니다. 이후에는 아래 "새로 추천" 버튼으로 목록 앞쪽에 새 주제를 쌓습니다.
        </p>
      </div>

      <GradeTopicStrip
        grade={value.grade}
        loading={gradeTopicsLoading}
        error={gradeTopicsError}
        topics={gradeTopics}
        onPick={onPickGradeTopic}
        onRegenerate={onRegenerateGradeTopics}
        onDelete={onDeleteGradeTopic}
        generatedTopicKeys={generatedTopicKeys}
      />

      <div>
        <div className="text-sm font-medium text-slate-700 mb-2">
          수학 개념 <span className="text-slate-400 font-normal">(직접 지정하려면 입력)</span>
        </div>
        <input
          type="text"
          placeholder="예: 분수의 곱셈, 비례식, 이차함수"
          value={value.concept}
          onChange={(e) => onChange({ ...value, concept: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
        />
      </div>

      <div>
        <div className="text-sm font-medium text-slate-700 mb-2">난이도</div>
        <div className="grid grid-cols-3 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onChange({ ...value, difficulty: d })}
              className={`px-3 py-2 rounded-lg text-sm border transition ${
                value.difficulty === d
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-slate-700 border-slate-300 hover:border-brand-500"
              }`}
            >
              {DIFFICULTY_LABEL[d]}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading || !value.grade || !value.concept.trim()}
        className="w-full rounded-lg bg-brand-600 text-white py-2.5 text-sm font-medium hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
      >
        {loading ? "주제 생성 중..." : "이 개념으로 주제 추천받기"}
      </button>
    </div>
  );
}

function GradeTopicStrip({
  grade,
  loading,
  error,
  topics,
  onPick,
  onRegenerate,
  onDelete,
  generatedTopicKeys,
}: {
  grade: string;
  loading: boolean;
  error: string | null;
  topics: Topic[];
  onPick: (t: Topic) => void;
  onRegenerate: () => void;
  onDelete: (id: string) => void;
  generatedTopicKeys: string[];
}) {
  const list = topics ?? [];
  const generatedSet = new Set(generatedTopicKeys);

  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!loading) {
      setElapsed(0);
      return;
    }
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [loading]);

  return (
    <div
      className={`bg-brand-50/60 border rounded-xl p-4 transition ${
        loading ? "border-brand-300 ring-1 ring-brand-200" : "border-brand-100"
      }`}
      aria-busy={loading}
      aria-live="polite"
    >
      <div className="flex items-center justify-between mb-2 gap-2">
        <div className="text-xs font-semibold text-brand-700 uppercase tracking-wide flex items-center gap-2">
          <span>
            {grade} 추천 주제{list.length > 0 ? ` · ${list.length}개` : ""}
          </span>
          {loading && (
            <span
              className="inline-block w-3 h-3 rounded-full border-2 border-brand-600 border-t-transparent animate-spin"
              aria-hidden
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRegenerate}
            disabled={loading}
            className="text-xs px-2.5 py-1 rounded-md bg-white border border-brand-200 text-brand-700 hover:bg-brand-100 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {loading ? (
              <>
                <span
                  className="inline-block w-3 h-3 rounded-full border-2 border-brand-600 border-t-transparent animate-spin"
                  aria-hidden
                />
                <span>추천 중... {elapsed}s</span>
              </>
            ) : (
              <>↻ 새로 추천</>
            )}
          </button>
        </div>
      </div>

      {loading && (
        <div className="mb-3">
          <div className="relative h-1 bg-brand-100 rounded-full overflow-hidden">
            <div className="absolute inset-y-0 w-1/3 bg-brand-500/80 rounded-full animate-mm-progress" />
          </div>
          <div className="text-[11px] text-brand-700/80 mt-1">
            AI가 {grade} 교과 과정에 맞는 융합 주제를 생각하고 있어요. 보통 20~40초 소요됩니다.
          </div>
        </div>
      )}

      {error && <div className="text-xs text-rose-600 mb-2">{error}</div>}

      {list.length === 0 && !loading && !error ? (
        <div className="text-xs text-slate-500">
          추천된 주제가 없습니다. <span className="text-brand-700">↻ 새로 추천</span>을 눌러 주제를 불러오세요.
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => (
              <li
                key={`sk-${i}`}
                className="h-[72px] rounded-lg bg-white/70 border border-brand-100 animate-pulse"
                aria-hidden
              />
            ))}
          {list.map((t) => {
            const generated = generatedSet.has(topicKey(t));
            return (
            <li key={t.id ?? t.title} className="relative group">
              <button
                onClick={() => onPick(t)}
                disabled={generated}
                title={generated ? "이미 문제를 생성한 주제입니다." : undefined}
                className={`w-full text-left border rounded-lg p-3 pr-8 transition ${
                  generated
                    ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70"
                    : "bg-white hover:bg-brand-50 border-brand-100 hover:border-brand-400"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`font-medium text-sm ${
                      generated ? "text-slate-400" : "text-slate-800"
                    }`}
                  >
                    {t.title}
                  </div>
                  {generated && (
                    <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-500">
                      생성 완료
                    </span>
                  )}
                  {t.concept && (
                    <span
                      className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded-full ${
                        generated
                          ? "bg-slate-200 text-slate-500"
                          : "bg-brand-100 text-brand-700"
                      }`}
                    >
                      {t.concept}
                    </span>
                  )}
                </div>
                <div
                  className={`text-xs mt-1 line-clamp-2 ${
                    generated ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {t.summary}
                </div>
              </button>
              {t.id && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(t.id!);
                  }}
                  aria-label="이 주제 숨기기"
                  title="이 주제 숨기기"
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 text-slate-400 hover:bg-rose-50 hover:text-rose-600 opacity-0 group-hover:opacity-100 focus:opacity-100 transition flex items-center justify-center text-xs border border-slate-200"
                >
                  ×
                </button>
              )}
            </li>
          );
          })}
        </ul>
      )}
      <p className="text-[11px] text-slate-500 mt-2">
        주제를 누르면 바로 문제 생성으로 이동합니다. 각 카드 우상단 ×로 목록에서 숨길 수 있어요.
      </p>
    </div>
  );
}
