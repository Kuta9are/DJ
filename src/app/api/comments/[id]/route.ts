import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { hasAdminAccess, requireAuth } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const commentId = Number.parseInt(id, 10);
    if (!Number.isFinite(commentId) || commentId <= 0) {
      return NextResponse.json({ error: "Некорректный ID комментария" }, { status: 400 });
    }

    const existing = await db
      .select({ id: comments.id, userId: comments.userId })
      .from(comments)
      .where(eq(comments.id, commentId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Комментарий не найден" }, { status: 404 });
    }

    if (existing[0].userId !== auth.user.id && !hasAdminAccess(auth.user)) {
      return NextResponse.json(
        { error: "Вы можете удалять только собственные комментарии" },
        { status: 403 }
      );
    }

    await db.delete(comments).where(eq(comments.id, commentId));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/comments/[id] error:", err);
    return NextResponse.json({ error: "Ошибка удаления комментария" }, { status: 500 });
  }
}
