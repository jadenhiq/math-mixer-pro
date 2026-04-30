"use client";

import type { Settings } from "@/types";

const KEY = "math-mixer.settings";

export const DEFAULT_SETTINGS: Settings = {
  geminiApiKey: "",
  textModel: "gemini-3.1-pro-preview",
  imageModel: "gemini-3.1-flash-image-preview",
};

export function loadSettings(): Settings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}
