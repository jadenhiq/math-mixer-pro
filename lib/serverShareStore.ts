import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ShareAttempt, SharedProblem, StoredProblem } from "@/types";

interface ShareStore {
  sharedProblems: SharedProblem[];
  attempts: ShareAttempt[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "shares.json");

function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

async function readStore(): Promise<ShareStore> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<ShareStore>;
    return {
      sharedProblems: Array.isArray(parsed.sharedProblems)
        ? parsed.sharedProblems
        : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    };
  } catch {
    return { sharedProblems: [], attempts: [] };
  }
}

async function writeStore(store: ShareStore): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

export async function createServerSharedProblem(input: {
  title: string;
  condition: StoredProblem["condition"];
  topic: StoredProblem["topic"];
  problem: StoredProblem["problem"];
  imageData: string | null;
  sourceProblemId?: string | null;
}): Promise<SharedProblem> {
  const store = await readStore();
  const now = Date.now();
  const shared: SharedProblem = {
    id: makeId(),
    createdAt: now,
    updatedAt: now,
    title: input.title,
    condition: input.condition,
    topic: input.topic,
    problem: input.problem,
    imageData: input.imageData,
    sourceProblemId: input.sourceProblemId ?? null,
  };
  store.sharedProblems.push(shared);
  await writeStore(store);
  return shared;
}

export async function getServerSharedProblem(
  id: string
): Promise<SharedProblem | undefined> {
  const store = await readStore();
  return store.sharedProblems.find((item) => item.id === id);
}

export async function listServerShareAttempts(
  shareId: string
): Promise<ShareAttempt[]> {
  const store = await readStore();
  return store.attempts
    .filter((item) => item.shareId === shareId)
    .sort((a, b) => a.submittedAt - b.submittedAt);
}

export async function addServerShareAttempt(
  input: Omit<ShareAttempt, "id" | "submittedAt">
): Promise<ShareAttempt> {
  const store = await readStore();
  const attempt: ShareAttempt = {
    ...input,
    id: makeId(),
    submittedAt: Date.now(),
  };
  store.attempts.push(attempt);
  await writeStore(store);
  return attempt;
}
