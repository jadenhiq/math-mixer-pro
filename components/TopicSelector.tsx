"use client";

import { topicKey } from "@/lib/generatedTopics";
import type { Topic } from "@/types";

export default function TopicSelector({
  topics,
  onSelect,
  onRegenerate,
  loading,
  generatedTopicKeys,
}: {
  topics: Topic[];
  onSelect: (t: Topic) => void;
  onRegenerate: () => void;
  loading: boolean;
  generatedTopicKeys: string[];
}) {
  const generatedSet = new Set(generatedTopicKeys);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">추천 주제</h2>
        <button
          onClick={onRegenerate}
          disabled={loading}
          className="text-xs text-slate-500 hover:text-slate-800 disabled:opacity-50"
        >
          ↻ 다시 추천
        </button>
      </div>
      <ul className="space-y-3">
        {topics.map((t, i) => {
          const generated = generatedSet.has(topicKey(t));
          return (
          <li key={i}>
            <button
              onClick={() => onSelect(t)}
              disabled={loading || generated}
              title={generated ? "이미 문제를 생성한 주제입니다." : undefined}
              className={`w-full text-left rounded-xl border p-4 transition ${
                generated
                  ? "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-70"
                  : "border-slate-200 hover:border-brand-500 hover:bg-brand-50/40 disabled:opacity-50"
              }`}
            >
              <div
                className={`font-medium ${
                  generated ? "text-slate-400" : "text-slate-800"
                }`}
              >
                {t.title}
                {generated && (
                  <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] text-slate-500">
                    생성 완료
                  </span>
                )}
              </div>
              <div
                className={`text-sm mt-1 leading-relaxed ${
                  generated ? "text-slate-400" : "text-slate-600"
                }`}
              >
                {t.summary}
              </div>
              {t.tags?.length ? (
                <div className="flex flex-wrap gap-1 mt-2">
                  {t.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        generated
                          ? "bg-slate-200 text-slate-400"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </button>
          </li>
        );
        })}
      </ul>
    </div>
  );
}
