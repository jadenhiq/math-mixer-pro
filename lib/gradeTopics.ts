"use client";

import type { Topic } from "@/types";

const PREFIX = "math-mixer.grade-topics:";

function keyFor(grade: string): string {
  return PREFIX + grade;
}

// Distinguishes "never fetched" from "user cleared the list".
// null = key never written (should auto-fetch on first encounter).
// array = user has a list (possibly empty if they deleted everything).
export function readGradeTopics(grade: string): Topic[] | null {
  if (typeof window === "undefined") return null;
  if (!grade) return null;
  const raw = localStorage.getItem(keyFor(grade));
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw) as Topic[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeGradeTopics(grade: string, topics: Topic[]): void {
  if (typeof window === "undefined" || !grade) return;
  localStorage.setItem(keyFor(grade), JSON.stringify(topics));
}

function makeId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Ensure every topic has a stable id before storage.
export function withIds(topics: Topic[]): Topic[] {
  return topics.map((t) => (t.id ? t : { ...t, id: makeId() }));
}

export function prependGradeTopics(grade: string, incoming: Topic[]): Topic[] {
  const existing = readGradeTopics(grade) ?? [];
  const next = [...withIds(incoming), ...existing];
  writeGradeTopics(grade, next);
  return next;
}

export function deleteGradeTopic(grade: string, id: string): Topic[] {
  const existing = readGradeTopics(grade) ?? [];
  const next = existing.filter((t) => t.id !== id);
  writeGradeTopics(grade, next);
  return next;
}
