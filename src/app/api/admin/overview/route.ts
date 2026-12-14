import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, contactMessages, news, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const [[newsCount], [commentsCount], [usersCount], [unreadCount]] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(news),
      db.select({ count: sql<number>`count(*)::int` }).from(comments),
      db.select({ count: sql<number>`count(*)::int` }).from(users),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(contactMessages)
        .where(eq(contactMessages.isRead, false)),
    ]);

    return NextResponse.json({
      newsCount: newsCount?.count ?? 0,
      commentsCount: commentsCount?.count ?? 0,
      usersCount: usersCount?.count ?? 0,
      unreadMessagesCount: unreadCount?.count ?? 0,
    });
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json({ error: "Ошибка загрузки статистики" }, { status: 500 });
  }
}
