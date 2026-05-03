"use client";

import type { Topic } from "@/types";

const KEY = "math-mixer.generated-topic-keys";

export function topicKey(topic: Topic): string {
  return [topic.title, topic.concept ?? "", topic.summary ?? ""]
    .map((part) => part.trim().toLowerCase())
    .join("::");
}

export function readGeneratedTopicKeys(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export function markGeneratedTopic(topic: Topic): string[] {
  if (typeof window === "undefined") return [];
  const key = topicKey(topic);
  const next = Array.from(new Set([...readGeneratedTopicKeys(), key]));
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
