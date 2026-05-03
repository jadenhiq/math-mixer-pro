"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import ProblemView from "@/components/ProblemView";
import ShareDialog from "@/components/ShareDialog";
import SettingsModal from "@/components/SettingsModal";
import { getShareUrl } from "@/lib/share";
import {
  deleteProblem,
  getProblem,
  saveProblem,
} from "@/lib/storage";
import type { ProblemText, StoredProblem } from "@/types";

export default function LibraryItemPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [item, setItem] = useState<StoredProblem | null | "missing">(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProblem(id).then((p) => setItem(p ?? "missing"));
  }, [id]);

  function updateProblem(next: ProblemText) {
    setItem((prev) =>
      prev && prev !== "missing" ? { ...prev, problem: next } : prev
    );
  }

  async function saveChanges() {
    if (!item || item === "missing") return;
    await saveProblem(item);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  }

  async function onDelete() {
    if (!item || item === "missing") return;
    if (!confirm("이 문제를 삭제하시겠습니까?")) return;
    await deleteProblem(item.id);
    router.push("/library");
  }

  function renameTitle() {
    if (!item || item === "missing") return;
    const next = prompt("제목을 수정하세요", item.title);
    if (!next || !next.trim()) return;
    setItem({ ...item, title: next.trim() });
  }

  async function createShare(title: string) {
    if (!item || item === "missing") return;
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title,
        condition: item.condition,
        topic: item.topic,
        problem: item.problem,
        imageData: item.imageData,
        sourceProblemId: item.id,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "공유 링크 생성 실패");
    const shared = data.shared;
    setShareUrl(getShareUrl(shared.id));
  }

  if (item === null) {
    return (
      <div className="min-h-screen">
        <Header onOpenSettings={() => setSettingsOpen(true)} />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            불러오는 중...
          </div>
        </main>
      </div>
    );
  }

  if (item === "missing") {
    return (
      <div className="min-h-screen">
        <Header onOpenSettings={() => setSettingsOpen(true)} />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            해당 문제를 찾을 수 없습니다.{" "}
            <Link href="/library" className="text-brand-600 hover:underline">
              보관함으로
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-4">
        <div className="flex items-center justify-between gap-3 no-print">
          <Link
            href="/library"
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            ← 보관함
          </Link>
          <div className="flex items-center gap-2">
            {savedFlash && (
              <span className="text-xs text-emerald-600">저장되었습니다</span>
            )}
            <button
              onClick={onDelete}
              className="text-xs px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
            >
              삭제
            </button>
          </div>
        </div>

        <ProblemView
          variant="view"
          condition={item.condition}
          topic={item.topic}
          problem={item.problem}
          onProblemChange={updateProblem}
          imageData={item.imageData}
          imageLoading={false}
          onSave={saveChanges}
          onShare={() => {
            setShareUrl(null);
            setShareOpen(true);
          }}
          extraHeaderActions={
            <button
              onClick={renameTitle}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50"
              title={item.title}
            >
              제목 수정
            </button>
          }
        />
      </main>
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        defaultTitle={item.title}
        shareUrl={shareUrl}
        onCreate={createShare}
      />
    </div>
  );
}
