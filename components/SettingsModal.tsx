"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "@/lib/settings";
import type { Settings } from "@/types";

export default function SettingsModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved?: (s: Settings) => void;
}) {
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (open) setS(loadSettings());
  }, [open]);

  if (!open) return null;

  function update<K extends keyof Settings>(k: K, v: Settings[K]) {
    setS((cur) => ({ ...cur, [k]: v }));
  }

  function submit() {
    saveSettings(s);
    onSaved?.(s);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">설정</h2>
          <button
            className="text-slate-500 hover:text-slate-700"
            onClick={onClose}
            aria-label="닫기"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <Field label="Gemini API Key">
            <input
              type="password"
              autoComplete="off"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="AIza..."
              value={s.geminiApiKey}
              onChange={(e) => update("geminiApiKey", e.target.value)}
            />
            <p className="text-[11px] text-slate-500 mt-1">
              텍스트·이미지 생성 모두 이 하나의 키를 사용합니다.
            </p>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="텍스트 모델">
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={s.textModel}
                onChange={(e) => update("textModel", e.target.value)}
              />
            </Field>
            <Field label="이미지 모델">
              <input
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={s.imageModel}
                onChange={(e) => update("imageModel", e.target.value)}
              />
            </Field>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            키는 이 브라우저의 localStorage에만 저장되며, 요청 시 Next.js API
            라우트에 헤더로 전달되어 Google Generative Language API로
            프록시됩니다. 서버에 영구 저장되지 않습니다.
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"
            onClick={onClose}
          >
            취소
          </button>
          <button
            className="px-4 py-2 rounded-lg text-sm bg-brand-600 text-white hover:bg-brand-700"
            onClick={submit}
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs font-medium text-slate-600 mb-1">{label}</div>
      {children}
    </label>
  );
}
