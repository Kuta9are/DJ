import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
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
        id: users.id,
        username: users.username,
        email: users.email,
        fullName: users.fullName,
        isStaff: users.isStaff,
        isSuperuser: users.isSuperuser,
        avatarColor: users.avatarColor,
        createdAt: users.createdAt,
        newsCount: sql<number>`(
          SELECT count(*)::int FROM ${news} WHERE ${news.authorId} = ${users.id}
        )`,
        commentsCount: sql<number>`(
          SELECT count(*)::int FROM ${comments} WHERE ${comments.userId} = ${users.id}
        )`,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return NextResponse.json({ error: "Не удалось загрузить пользователей" }, { status: 500 });
  }
}
