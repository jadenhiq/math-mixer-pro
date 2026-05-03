import type { RankedShareAttempt, ShareAttempt } from "@/types";

function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[,.!?;:'"`~()[\]{}]/g, "")
    .replace(/정답은?|답은?|입니다|이다|개|명|원|cm|m|kg|g/g, "");
}

function firstNumber(value: string): number | null {
  const match = value.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

export function gradeAnswer(userAnswer: string, correctAnswer: string): boolean {
  const userNumber = firstNumber(userAnswer);
  const correctNumber = firstNumber(correctAnswer);
  if (userNumber !== null && correctNumber !== null) {
    return Math.abs(userNumber - correctNumber) < 1e-9;
  }
  return normalizeAnswer(userAnswer) === normalizeAnswer(correctAnswer);
}

export function rankAttempts(attempts: ShareAttempt[]): RankedShareAttempt[] {
  const sorted = [...attempts].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.seconds !== b.seconds) return a.seconds - b.seconds;
    return a.submittedAt - b.submittedAt;
  });

  let previous: ShareAttempt | null = null;
  let rank = 0;
  return sorted.map((attempt, index) => {
    if (
      !previous ||
      previous.score !== attempt.score ||
      previous.seconds !== attempt.seconds
    ) {
      rank = index + 1;
    }
    previous = attempt;
    return { ...attempt, rank };
  });
}

export function formatSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

export function getShareUrl(id: string): string {
  if (typeof window === "undefined") return `/share/${id}`;
  return `${window.location.origin}/share/${id}`;
}
