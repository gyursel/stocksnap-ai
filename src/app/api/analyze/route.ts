import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

async function fileToPart(file: File) {
  const bytes = Buffer.from(await file.arrayBuffer());

  return {
    inlineData: {
      mimeType: file.type || "image/jpeg",
      data: bytes.toString("base64"),
    },
  };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const reference = formData.get("reference");
    const current = formData.get("current");

    if (!(reference instanceof File) || !(current instanceof File)) {
      return NextResponse.json(
        { error: "Missing reference or current image" },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { text: "IMAGE 1: Това е ЕТАЛОННА снимка на напълно заредена витрина." },
        await fileToPart(reference),
        { text: "IMAGE 2: Това е ТЕКУЩАТА снимка на същата витрина." },
        await fileToPart(current),
        {
          text: `
Ти си AI асистент за ресторант/бар склад.

Сравни двете снимки:
- IMAGE 1 = пълна витрина
- IMAGE 2 = текущо състояние

Задача:
1. Разпознай продуктите по рафтове.
2. Прецени колко бройки има в пълната витрина.
3. Прецени колко бройки има в текущата витрина.
4. Изчисли липсващите бройки.
5. Върни САМО практичен списък за зареждане.

Формат:

📦 Липсващи бройки:
- Beck's: еталон 24 / текущо 13 / зареди 11 бр.
- Staropramen: еталон 24 / текущо 15 / зареди 9 бр.

✅ Добре заредени:
- Продукт: текущо почти пълно

Правила:
- Пиши на български.
- Задължително показвай числа.
- Ако не си сигурен, напиши "~" пред числото.
- Не обяснявай дълго.
`,
        },
      ],
    });

    return NextResponse.json({
      result: response.text || "Няма резултат.",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "AI compare failed" },
      { status: 500 }
    );
  }
}
