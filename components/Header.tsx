"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadSettings } from "@/lib/settings";

export default function Header({
  onOpenSettings,
}: {
  onOpenSettings: () => void;
}) {
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const sync = () => setHasKey(!!loadSettings().geminiApiKey);
    sync();
    window.addEventListener("settings-updated", sync);
    return () => window.removeEventListener("settings-updated", sync);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 no-print">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🧮</span>
          <span className="font-bold text-slate-800">Math-Mixer Pro</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-slate-600 hover:text-slate-900">
            문제 생성
          </Link>
          <Link href="/library" className="text-slate-600 hover:text-slate-900">
            내 보관함
          </Link>
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                hasKey ? "bg-emerald-500" : "bg-slate-300"
              }`}
            />
            Gemini
          </span>
          <button
            onClick={onOpenSettings}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm"
          >
            ⚙ 설정
          </button>
        </nav>
      </div>
    </header>
  );
}
