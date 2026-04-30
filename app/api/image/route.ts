import { NextRequest, NextResponse } from "next/server";
import { generateGeminiImage } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-gemini-key");
    const model =
      req.headers.get("x-image-model") || "gemini-3.1-flash-image-preview";
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API 키가 설정되지 않았습니다." },
        { status: 400 }
      );
    }

    const body = (await req.json()) as { prompt: string };
    if (!body?.prompt) {
      return NextResponse.json(
        { error: "prompt가 비어 있습니다." },
        { status: 400 }
      );
    }

    const styleSuffix =
      ", clean 2D flat educational illustration or 3D render, bright and cheerful colors, Korean math textbook style, no text, no numbers, no letters";

    const result = await generateGeminiImage({
      apiKey,
      model,
      prompt: body.prompt + styleSuffix,
    });

    const dataUrl = `data:${result.mimeType};base64,${result.data}`;
    return NextResponse.json({ imageData: dataUrl });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[/api/image] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
