"use client";

import { useEffect, useState } from "react";
import { createQrSvgDataUrl } from "@/lib/qr";

export default function ShareDialog({
  open,
  defaultTitle,
  shareUrl,
  onCreate,
  onClose,
}: {
  open: boolean;
  defaultTitle: string;
  shareUrl: string | null;
  onCreate: (title: string) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(defaultTitle);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(defaultTitle);
    setCopied(false);
    setError(null);
  }, [open, defaultTitle]);

  if (!open) return null;

  async function create() {
    setCreating(true);
    try {
      await onCreate(title.trim() || defaultTitle);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCreating(false);
    }
  }

  async function copy() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  }

  let qrUrl: string | null = null;
  try {
    qrUrl = shareUrl ? createQrSvgDataUrl(shareUrl) : null;
  } catch {
    qrUrl = null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4 no-print">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">학생 공유</h2>
            <p className="text-xs text-slate-500 mt-1">
              링크를 받은 학생은 문제를 풀고 랭킹에 기록됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
            aria-label="닫기"
          >
            ✕
          </button>
        </div>

        {!shareUrl ? (
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600">공유 제목</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            {error && <div className="text-xs text-rose-600">{error}</div>}
            <button
              type="button"
              onClick={create}
              disabled={creating}
              className="w-full rounded-lg bg-emerald-600 text-white py-2.5 text-sm font-medium hover:bg-emerald-700 disabled:opacity-60"
            >
              {creating ? "공유 링크 생성 중..." : "공유 링크 만들기"}
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-xs text-emerald-800">
              공유 링크가 생성되었습니다. 링크를 복사해 학생에게 전달하세요.
            </div>
            {qrUrl && (
              <div className="flex justify-center">
                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrUrl} alt="공유 QR 코드" className="h-60 w-60" />
                </div>
              </div>
            )}
            <div className="break-all rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs text-slate-700">
              {shareUrl}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={copy}
                className="rounded-lg bg-emerald-600 text-white py-2.5 text-sm font-medium hover:bg-emerald-700"
              >
                {copied ? "복사됨" : "링크 복사"}
              </button>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-300 py-2.5 text-center text-sm hover:bg-slate-50"
              >
                학생 화면 열기
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
