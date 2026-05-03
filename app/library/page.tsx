"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import SettingsModal from "@/components/SettingsModal";
import {
  createFolder,
  deleteFolder,
  deleteProblem,
  listFolders,
  listProblems,
} from "@/lib/storage";
import { renderMathTextHtml } from "@/lib/mathText";
import type { Folder, StoredProblem } from "@/types";
import { DIFFICULTY_LABEL } from "@/types";

export default function LibraryPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [items, setItems] = useState<StoredProblem[]>([]);
  const [activeFolder, setActiveFolder] = useState<string | "all" | "none">("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [newFolder, setNewFolder] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");

  async function refresh() {
    const [fs, ps] = await Promise.all([listFolders(), listProblems()]);
    setFolders(fs);
    setItems(ps);
  }

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    let list = items;
    if (activeFolder === "none") list = list.filter((i) => !i.folderId);
    else if (activeFolder !== "all") list = list.filter((i) => i.folderId === activeFolder);

    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((i) => {
      const hay = [
        i.title,
        i.condition?.concept,
        i.condition?.grade,
        i.topic?.title,
        i.topic?.summary,
        i.problem?.passage,
        i.problem?.question,
        ...(i.topic?.tags ?? []),
        ...(i.tags ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, activeFolder, query]);

  async function addFolder() {
    const name = newFolder.trim();
    if (!name) return;
    await createFolder(name);
    setNewFolder("");
    refresh();
  }

  async function removeFolder(id: string) {
    if (!confirm("폴더를 삭제하시겠습니까? 폴더 안 문제는 '폴더 없음'으로 이동합니다.")) return;
    await deleteFolder(id);
    if (activeFolder === id) setActiveFolder("all");
    refresh();
  }

  async function removeProblem(id: string) {
    if (!confirm("이 문제를 삭제하시겠습니까?")) return;
    await deleteProblem(id);
    setSelected((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
    refresh();
  }

  function toggleSelect(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function exportPdf() {
    const picked = items.filter((i) => selected.has(i.id));
    if (picked.length === 0) {
      alert("내보낼 문제를 선택하세요.");
      return;
    }
    openPrintWindow(picked);
  }

  return (
    <div className="min-h-screen">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6">
          <aside className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                폴더
              </div>
              <ul className="space-y-1 text-sm">
                <FolderItem
                  label="전체"
                  active={activeFolder === "all"}
                  onClick={() => setActiveFolder("all")}
                  count={items.length}
                />
                <FolderItem
                  label="폴더 없음"
                  active={activeFolder === "none"}
                  onClick={() => setActiveFolder("none")}
                  count={items.filter((i) => !i.folderId).length}
                />
                {folders.map((f) => (
                  <FolderItem
                    key={f.id}
                    label={f.name}
                    active={activeFolder === f.id}
                    onClick={() => setActiveFolder(f.id)}
                    onDelete={() => removeFolder(f.id)}
                    count={items.filter((i) => i.folderId === f.id).length}
                  />
                ))}
              </ul>
              <div className="flex gap-1 mt-3">
                <input
                  value={newFolder}
                  onChange={(e) => setNewFolder(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addFolder()}
                  placeholder="새 폴더"
                  className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-xs"
                />
                <button
                  onClick={addFolder}
                  className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-xs"
                >
                  +
                </button>
              </div>
            </div>
          </aside>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h1 className="text-xl font-semibold">내 보관함</h1>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">
                  {selected.size}개 선택됨
                </span>
                <button
                  onClick={exportPdf}
                  disabled={selected.size === 0}
                  className="px-3 py-1.5 rounded-lg text-sm bg-brand-600 text-white hover:bg-brand-700 disabled:bg-slate-300"
                >
                  PDF 내보내기
                </button>
              </div>
            </div>

            <div className="mb-4 relative">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="제목 · 주제 · 개념 · 태그로 검색"
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
                🔍
              </span>
              {query && (
                <div className="mt-1 text-[11px] text-slate-500">
                  검색 결과 {filtered.length}개
                </div>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                {query ? (
                  <>검색어와 일치하는 문제가 없습니다.</>
                ) : (
                  <>
                    저장된 문제가 없습니다.{" "}
                    <Link href="/" className="text-brand-600 hover:underline">
                      문제 만들러 가기
                    </Link>
                  </>
                )}
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((p) => (
                  <li
                    key={p.id}
                    className={`bg-white rounded-2xl border ${
                      selected.has(p.id)
                        ? "border-brand-500 ring-2 ring-brand-200"
                        : "border-slate-200"
                    } overflow-hidden flex flex-col relative group`}
                  >
                    <Link
                      href={`/library/${p.id}`}
                      className="aspect-video bg-slate-100 w-full overflow-hidden text-left block"
                    >
                      {p.imageData ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.imageData}
                          alt={p.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                          이미지 없음
                        </div>
                      )}
                    </Link>
                    <label
                      title="PDF 내보내기에 포함"
                      className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-md bg-white/90 border border-slate-200 text-[11px] text-slate-600 shadow-sm cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        className="accent-brand-600"
                      />
                      선택
                    </label>
                    <div className="p-4 flex-1 flex flex-col">
                      <Link href={`/library/${p.id}`} className="block">
                        <div className="text-xs text-slate-500">
                          {p.condition.grade} · {p.condition.concept} ·{" "}
                          {DIFFICULTY_LABEL[p.condition.difficulty]}
                        </div>
                        <div className="font-medium mt-1 line-clamp-2 hover:text-brand-700">
                          {p.title}
                        </div>
                      </Link>
                      {p.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {p.tags.slice(0, 4).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setQuery(t)}
                              className="text-[10px] bg-slate-100 hover:bg-brand-100 text-slate-600 hover:text-brand-700 px-1.5 py-0.5 rounded-full"
                            >
                              #{t}
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="mt-3 flex gap-1 text-xs">
                        <Link
                          href={`/library/${p.id}`}
                          className="flex-1 py-1.5 rounded-md border border-brand-300 text-brand-700 text-center hover:bg-brand-50"
                        >
                          열기
                        </Link>
                        <button
                          onClick={() => openPrintWindow([p])}
                          className="flex-1 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50"
                        >
                          PDF
                        </button>
                        <button
                          onClick={() => removeProblem(p.id)}
                          className="flex-1 py-1.5 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

function FolderItem({
  label,
  active,
  onClick,
  onDelete,
  count,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  onDelete?: () => void;
  count: number;
}) {
  return (
    <li className="flex items-center group">
      <button
        onClick={onClick}
        className={`flex-1 text-left px-2 py-1.5 rounded-md flex items-center justify-between ${
          active
            ? "bg-brand-50 text-brand-700 font-medium"
            : "text-slate-700 hover:bg-slate-100"
        }`}
      >
        <span className="truncate">{label}</span>
        <span className="text-[10px] text-slate-400 ml-2">{count}</span>
      </button>
      {onDelete && (
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 px-1 text-xs"
          aria-label="폴더 삭제"
        >
          ✕
        </button>
      )}
    </li>
  );
}

function openPrintWindow(problems: StoredProblem[]) {
  const html = buildPrintHtml(problems);
  const w = window.open("", "_blank");
  if (!w) {
    alert("팝업이 차단되었습니다. 브라우저 설정에서 허용해주세요.");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  // Wait for images before print.
  w.onload = () => {
    setTimeout(() => w.print(), 300);
  };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildPrintHtml(problems: StoredProblem[]): string {
  const css = `
    @page { size: A4; margin: 18mm; }
    body { font-family: 'Pretendard','Malgun Gothic',sans-serif; color: #0f172a; }
    h1 { font-size: 14pt; margin: 0 0 4pt; }
    .meta { font-size: 9pt; color: #64748b; margin-bottom: 8pt; }
    .problem { page-break-inside: avoid; margin-bottom: 24pt; padding-bottom: 16pt; border-bottom: 1px dashed #cbd5e1; }
    .problem:last-child { border-bottom: none; }
    .row { display: flex; gap: 12pt; align-items: flex-start; }
    .img { width: 36%; max-width: 160pt; background: #f1f5f9; border-radius: 6pt; overflow: hidden; }
    .img img { width: 100%; display: block; }
    .text { flex: 1; font-size: 10.5pt; line-height: 1.55; }
    .label { font-size: 8.5pt; color: #2563eb; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; margin-top: 8pt; margin-bottom: 2pt; }
    .answer { margin-top: 10pt; padding: 8pt 10pt; background: #f8fafc; border-left: 3px solid #2563eb; border-radius: 4pt; font-size: 10pt; }
    .mm-math { display: inline-flex; align-items: center; gap: 0.12em; vertical-align: -0.12em; font-family: 'Cambria Math','Times New Roman',serif; font-size: 1.05em; line-height: 1.25; white-space: nowrap; }
    .mm-math sup, .mm-math sub { font-size: 0.72em; line-height: 0; }
    .mm-frac { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0.9em; margin: 0 0.08em; vertical-align: middle; line-height: 1; }
    .mm-num, .mm-den { display: block; padding: 0 0.18em; text-align: center; line-height: 1.05; }
    .mm-num { border-bottom: 1px solid currentColor; }
    .mm-den { padding-top: 0.12em; }
    .mm-sqrt { display: inline-flex; align-items: stretch; margin: 0 0.08em; }
    .mm-root { padding-right: 0.03em; font-size: 1.12em; }
    .mm-radicand { border-top: 1px solid currentColor; padding: 0.02em 0.12em 0; }
    .mm-box { display: inline-flex; width: 0.95em; height: 0.95em; align-items: center; justify-content: center; vertical-align: -0.1em; font-family: 'Cambria Math','Times New Roman',serif; font-size: 1.05em; line-height: 1; }
  `;
  const body = problems
    .map((p) => {
      const img = p.imageData
        ? `<div class="img"><img src="${p.imageData}"/></div>`
        : "";
      return `
      <article class="problem">
        <h1>${escapeHtml(p.title)}</h1>
        <div class="meta">${escapeHtml(p.condition.grade)} · ${escapeHtml(
        p.condition.concept
      )} · ${DIFFICULTY_LABEL[p.condition.difficulty]}</div>
        <div class="row">
          ${img}
          <div class="text">
            <div class="label">지문</div>
            <div>${renderMathTextHtml(p.problem.passage)}</div>
            <div class="label">문제</div>
            <div><strong>${renderMathTextHtml(p.problem.question)}</strong></div>
          </div>
        </div>
        <div class="answer">
          <div class="label" style="color:#334155">정답</div>
          <div>${renderMathTextHtml(p.problem.answer)}</div>
          <div class="label" style="color:#334155">해설</div>
          <div>${renderMathTextHtml(p.problem.explanation)}</div>
        </div>
      </article>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"/>
<title>Math-Mixer Pro — 활동지</title>
<style>${css}</style>
</head><body>${body}</body></html>`;
}
