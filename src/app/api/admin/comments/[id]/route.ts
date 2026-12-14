import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const commentId = Number.parseInt(id, 10);
    if (!Number.isFinite(commentId) || commentId <= 0) {
      return NextResponse.json({ error: "Некорректный ID комментария" }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body.isApproved !== "boolean") {
      return NextResponse.json({ error: "Укажите статус isApproved" }, { status: 400 });
    }

    const [updated] = await db
      .update(comments)
      .set({ isApproved: body.isApproved, updatedAt: new Date() })
      .where(eq(comments.id, commentId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Комментарий не найден" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/admin/comments/[id] error:", err);
    return NextResponse.json({ error: "Ошибка обновления комментария" }, { status: 500 });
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
    const commentId = Number.parseInt(id, 10);
    if (!Number.isFinite(commentId) || commentId <= 0) {
      return NextResponse.json({ error: "Некорректный ID комментария" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(comments)
      .where(eq(comments.id, commentId))
      .returning({ id: comments.id });

    if (!deleted) {
      return NextResponse.json({ error: "Комментарий не найден" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/comments/[id] error:", err);
    return NextResponse.json({ error: "Ошибка удаления комментария" }, { status: 500 });
  }
}
