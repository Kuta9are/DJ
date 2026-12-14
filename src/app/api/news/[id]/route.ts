import { NextResponse } from "next/server";
import { getCurrentUser, hasAdminAccess } from "@/lib/auth";
import { queryCommentsForNews, queryNewsById } from "@/lib/news-queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const newsId = Number.parseInt(id, 10);
    if (!Number.isFinite(newsId) || newsId <= 0) {
      return NextResponse.json({ error: "Некорректный идентификатор новости" }, { status: 400 });
    }

    const user = await getCurrentUser();
    const article = await queryNewsById(newsId, hasAdminAccess(user));
    if (!article) {
      return NextResponse.json({ error: "Новость не найдена" }, { status: 404 });
    }

    const comments = await queryCommentsForNews(newsId);
    return NextResponse.json({ article, comments });
  } catch (err) {
    console.error("GET /api/news/[id] error:", err);
    return NextResponse.json({ error: "Ошибка загрузки новости" }, { status: 500 });
  }
}
