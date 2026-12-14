import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, news } from "@/db/schema";
import { hasAdminAccess, requireAuth } from "@/lib/auth";
import { commentCreateSchema, getFirstZodError } from "@/lib/validators";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const newsId = Number.parseInt(id, 10);
    if (!Number.isFinite(newsId) || newsId <= 0) {
      return NextResponse.json({ error: "Некорректный идентификатор новости" }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Некорректный формат запроса" }, { status: 400 });
    }

    const parsed = commentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const condition = hasAdminAccess(auth.user)
      ? eq(news.id, newsId)
      : and(eq(news.id, newsId), eq(news.isPublished, true));

    const existingNews = await db
      .select({ id: news.id })
      .from(news)
      .where(condition)
      .limit(1);

    if (existingNews.length === 0) {
      return NextResponse.json({ error: "Новость не найдена" }, { status: 404 });
    }

    const [created] = await db
      .insert(comments)
      .values({
        newsId,
        userId: auth.user.id,
        content: parsed.data.content,
        isApproved: true,
      })
      .returning();

    return NextResponse.json(
      {
        comment: {
          id: created.id,
          newsId: created.newsId,
          userId: created.userId,
          content: created.content,
          isApproved: created.isApproved,
          createdAt: created.createdAt,
          authorName: auth.user.fullName,
          authorUsername: auth.user.username,
          authorAvatarColor: auth.user.avatarColor,
          authorIsStaff: auth.user.isStaff,
          authorIsSuperuser: auth.user.isSuperuser,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/news/[id]/comments error:", err);
    return NextResponse.json(
      { error: "Не удалось опубликовать комментарий" },
      { status: 500 }
    );
  }
}
