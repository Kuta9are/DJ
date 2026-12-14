import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(filename);

    if (!/^[a-zA-Z0-9._-]+$/.test(safeName) || safeName !== filename) {
      return NextResponse.json({ error: "Некорректное имя файла" }, { status: 400 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = EXT_TO_MIME[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Неподдерживаемый тип файла" }, { status: 400 });
    }

    const filePath = path.join(UPLOAD_DIR, safeName);
    const data = await fs.readFile(filePath);

    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Файл не найден" }, { status: 404 });
  }
}
