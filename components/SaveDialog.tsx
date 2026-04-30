"use client";

import { useEffect, useState } from "react";
import type { Folder } from "@/types";
import { createFolder, listFolders } from "@/lib/storage";

export default function SaveDialog({
  open,
  onClose,
  defaultTitle,
  defaultTags,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  defaultTitle: string;
  defaultTags: string[];
  onConfirm: (args: {
    title: string;
    tags: string[];
    folderId: string | null;
  }) => void;
}) {
  const [title, setTitle] = useState(defaultTitle);
  const [tagsInput, setTagsInput] = useState(defaultTags.join(", "));
  const [folders, setFolders] = useState<Folder[]>([]);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(defaultTitle);
    setTagsInput(defaultTags.join(", "));
    listFolders().then(setFolders);
  }, [open, defaultTitle, defaultTags]);

  if (!open) return null;

  async function addFolder() {
    const name = newFolder.trim();
    if (!name) return;
    const f = await createFolder(name);
    setFolders((prev) => [...prev, f]);
    setFolderId(f.id);
    setNewFolder("");
  }

  function submit() {
    const tags = tagsInput
      .split(",")
      .map((s) => s.trim().replace(/^#/, ""))
      .filter(Boolean);
    onConfirm({ title: title.trim() || defaultTitle, tags, folderId });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">보관함에 저장</h2>
          <button
            className="text-slate-500 hover:text-slate-700"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <div className="text-xs font-medium text-slate-600 mb-1">제목</div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block">
            <div className="text-xs font-medium text-slate-600 mb-1">
              태그 (쉼표 구분)
            </div>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="분수, 과학융합, 심화"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <div>
            <div className="text-xs font-medium text-slate-600 mb-1">폴더</div>
            <select
              value={folderId ?? ""}
              onChange={(e) => setFolderId(e.target.value || null)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">(폴더 없음)</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2 mt-2">
              <input
                value={newFolder}
                onChange={(e) => setNewFolder(e.target.value)}
                placeholder="새 폴더 이름"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                onClick={addFolder}
                className="px-3 py-2 rounded-lg text-sm bg-slate-100 hover:bg-slate-200"
              >
                추가
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100"
          >
            취소
          </button>
          <button
            onClick={submit}
            className="px-4 py-2 rounded-lg text-sm bg-brand-600 text-white hover:bg-brand-700"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
}
