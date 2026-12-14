import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments, news, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const items = await db
      .select({
        id: comments.id,
        newsId: comments.newsId,
        newsTitle: news.title,
        userId: comments.userId,
        authorName: users.fullName,
        authorUsername: users.username,
        content: comments.content,
        isApproved: comments.isApproved,
        createdAt: comments.createdAt,
      })
      .from(comments)
      .innerJoin(news, eq(comments.newsId, news.id))
      .innerJoin(users, eq(comments.userId, users.id))
      .orderBy(desc(comments.createdAt), desc(comments.id));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/admin/comments error:", err);
    return NextResponse.json({ error: "Не удалось загрузить комментарии" }, { status: 500 });
  }
}
