import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const messageId = Number.parseInt(id, 10);
    if (!Number.isFinite(messageId) || messageId <= 0) {
      return NextResponse.json({ error: "Некорректный ID обращения" }, { status: 400 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body.isRead !== "boolean") {
      return NextResponse.json({ error: "Укажите статус isRead" }, { status: 400 });
    }

    const [updated] = await db
      .update(contactMessages)
      .set({ isRead: body.isRead })
      .where(eq(contactMessages.id, messageId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Обращение не найдено" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/admin/messages/[id] error:", err);
    return NextResponse.json({ error: "Ошибка обновления обращения" }, { status: 500 });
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
    const messageId = Number.parseInt(id, 10);
    if (!Number.isFinite(messageId) || messageId <= 0) {
      return NextResponse.json({ error: "Некорректный ID обращения" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(contactMessages)
      .where(eq(contactMessages.id, messageId))
      .returning({ id: contactMessages.id });

    if (!deleted) {
      return NextResponse.json({ error: "Обращение не найдено" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/messages/[id] error:", err);
    return NextResponse.json({ error: "Ошибка удаления обращения" }, { status: 500 });
  }
}
