const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export interface GeminiTextOpts {
  apiKey: string;
  model: string;
  prompt: string;
  maxOutputTokens?: number;
  temperature?: number;
  json?: boolean;
  // Gemini 3 thinking budget. 0 disables thinking (fastest, cheapest);
  // -1 lets the model decide; positive caps thinking tokens.
  thinkingBudget?: number;
}

export async function generateGeminiText(opts: GeminiTextOpts): Promise<string> {
  const url = `${BASE}/${encodeURIComponent(opts.model)}:generateContent?key=${encodeURIComponent(
    opts.apiKey
  )}`;

  const generationConfig: Record<string, unknown> = {
    temperature: opts.temperature ?? 0.85,
    maxOutputTokens: opts.maxOutputTokens ?? 2500,
  };
  if (opts.json) generationConfig.responseMimeType = "application/json";
  if (typeof opts.thinkingBudget === "number") {
    generationConfig.thinkingConfig = { thinkingBudget: opts.thinkingBudget };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      generationConfig,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini text ${res.status}: ${text}`);
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  // Thinking models (e.g. gemini-3-pro-preview) return reasoning with
  // `thought: true`; we only want the final output parts.
  const text = parts
    .filter((p: { thought?: boolean }) => !p?.thought)
    .map((p: { text?: string }) => (typeof p?.text === "string" ? p.text : ""))
    .join("")
    .trim();
  if (!text) {
    const finish = data?.candidates?.[0]?.finishReason ?? "unknown";
    const blocked = data?.promptFeedback?.blockReason;
    throw new Error(
      `Gemini text: empty response (finishReason=${finish}${
        blocked ? `, blocked=${blocked}` : ""
      })`
    );
  }
  return text;
}

// Some models still wrap JSON in ```json fences despite responseMimeType.
// Strip fences and extract the first balanced {...} block as a safety net.
export function extractJson<T>(raw: string): T {
  let s = raw.trim();
  s = s.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first === -1 || last === -1) {
    throw new Error(
      `No JSON object found in model output. Raw: ${raw.slice(0, 400)}`
    );
  }
  try {
    return JSON.parse(s.slice(first, last + 1)) as T;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(
      `JSON parse failed (${msg}). Raw: ${raw.slice(0, 400)}`
    );
  }
}

export interface GeminiImageOpts {
  apiKey: string;
  model: string;
  prompt: string;
}

export interface GeminiImageResult {
  mimeType: string;
  data: string; // base64
}

export async function generateGeminiImage(
  opts: GeminiImageOpts
): Promise<GeminiImageResult> {
  const url = `${BASE}/${encodeURIComponent(opts.model)}:generateContent?key=${encodeURIComponent(
    opts.apiKey
  )}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"] },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini image ${res.status}: ${text}`);
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  for (const p of parts) {
    const inline = p?.inlineData ?? p?.inline_data;
    if (inline?.data) {
      return {
        mimeType: inline.mimeType ?? inline.mime_type ?? "image/png",
        data: inline.data as string,
      };
    }
  }
  throw new Error("Gemini image: no image data in response");
}
