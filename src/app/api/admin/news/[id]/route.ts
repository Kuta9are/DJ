import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { news } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { estimateReadingMinutes } from "@/lib/format";
import { getFirstZodError, newsPayloadSchema } from "@/lib/validators";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const newsId = Number.parseInt(id, 10);
    if (!Number.isFinite(newsId) || newsId <= 0) {
      return NextResponse.json({ error: "Некорректный ID новости" }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Некорректный формат запроса" }, { status: 400 });
    }

    const parsed = newsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const { title, excerpt, content, category, imageUrl, publishedAt, isPublished } = parsed.data;
    const pubDate = publishedAt ? new Date(publishedAt) : undefined;
    const safePubDate = pubDate && !Number.isNaN(pubDate.getTime()) ? pubDate : undefined;

    const [updated] = await db
      .update(news)
      .set({
        title,
        excerpt,
        content,
        category,
        imageUrl,
        ...(safePubDate ? { publishedAt: safePubDate } : {}),
        isPublished,
        readingMinutes: estimateReadingMinutes(content),
        updatedAt: new Date(),
      })
      .where(eq(news.id, newsId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Новость не найдена" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/admin/news/[id] error:", err);
    return NextResponse.json({ error: "Не удалось обновить новость" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const newsId = Number.parseInt(id, 10);
    if (!Number.isFinite(newsId) || newsId <= 0) {
      return NextResponse.json({ error: "Некорректный ID новости" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(news)
      .where(eq(news.id, newsId))
      .returning({ id: news.id });

    if (!deleted) {
      return NextResponse.json({ error: "Новость не найдена" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/news/[id] error:", err);
    return NextResponse.json({ error: "Не удалось удалить новость" }, { status: 500 });
  }
}
