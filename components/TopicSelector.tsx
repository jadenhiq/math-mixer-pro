"use client";

import type { Topic } from "@/types";

export default function TopicSelector({
  topics,
  onSelect,
  onRegenerate,
  loading,
}: {
  topics: Topic[];
  onSelect: (t: Topic) => void;
  onRegenerate: () => void;
  loading: boolean;
}) {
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
        {topics.map((t, i) => (
          <li key={i}>
            <button
              onClick={() => onSelect(t)}
              disabled={loading}
              className="w-full text-left rounded-xl border border-slate-200 p-4 hover:border-brand-500 hover:bg-brand-50/40 transition disabled:opacity-50"
            >
              <div className="font-medium text-slate-800">{t.title}</div>
              <div className="text-sm text-slate-600 mt-1 leading-relaxed">
                {t.summary}
              </div>
              {t.tags?.length ? (
                <div className="flex flex-wrap gap-1 mt-2">
                  {t.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
