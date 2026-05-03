"use client";

import { openDB, type IDBPDatabase } from "idb";
import type { Folder, StoredProblem } from "@/types";

const DB_NAME = "math-mixer";
const DB_VERSION = 1;
export const RECENT_GENERATED_FOLDER_NAME = "최근 생성문항";

async function getDb(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("problems")) {
        const s = db.createObjectStore("problems", { keyPath: "id" });
        s.createIndex("createdAt", "createdAt");
        s.createIndex("folderId", "folderId");
      }
      if (!db.objectStoreNames.contains("folders")) {
        db.createObjectStore("folders", { keyPath: "id" });
      }
    },
  });
}

export function uid(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

export async function saveProblem(p: StoredProblem): Promise<void> {
  const db = await getDb();
  await db.put("problems", p);
}

export async function deleteProblem(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("problems", id);
}

export async function listProblems(): Promise<StoredProblem[]> {
  const db = await getDb();
  const all = (await db.getAll("problems")) as StoredProblem[];
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getProblem(id: string): Promise<StoredProblem | undefined> {
  const db = await getDb();
  return (await db.get("problems", id)) as StoredProblem | undefined;
}

export async function listFolders(): Promise<Folder[]> {
  const db = await getDb();
  const all = (await db.getAll("folders")) as Folder[];
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function createFolder(name: string): Promise<Folder> {
  const folder: Folder = { id: uid(), name, createdAt: Date.now() };
  const db = await getDb();
  await db.put("folders", folder);
  return folder;
}

export async function getOrCreateFolder(name: string): Promise<Folder> {
  const trimmed = name.trim();
  const folders = await listFolders();
  const existing = folders.find((f) => f.name.trim() === trimmed);
  if (existing) return existing;
  return createFolder(trimmed);
}

export async function deleteFolder(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("folders", id);
  // detach problems from this folder
  const all = (await db.getAll("problems")) as StoredProblem[];
  const tx = db.transaction("problems", "readwrite");
  for (const p of all) {
    if (p.folderId === id) {
      p.folderId = null;
      await tx.store.put(p);
    }
  }
  await tx.done;
}
