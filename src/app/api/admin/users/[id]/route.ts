import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  if (!auth.user.isSuperuser) {
    return NextResponse.json(
      { error: "Изменять права доступа может только суперпользователь" },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const targetId = Number.parseInt(id, 10);
    if (!Number.isFinite(targetId) || targetId <= 0) {
      return NextResponse.json({ error: "Некорректный ID пользователя" }, { status: 400 });
    }

    if (targetId === auth.user.id) {
      return NextResponse.json(
        { error: "Нельзя изменить собственные права администратора" },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body.isStaff !== "boolean") {
      return NextResponse.json({ error: "Укажите значение isStaff" }, { status: 400 });
    }

    const [updated] = await db
      .update(users)
      .set({ isStaff: body.isStaff })
      .where(eq(users.id, targetId))
      .returning({
        id: users.id,
        username: users.username,
        isStaff: users.isStaff,
        isSuperuser: users.isSuperuser,
      });

    if (!updated) {
      return NextResponse.json({ error: "Пользователь не найден" }, { status: 404 });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("PATCH /api/admin/users/[id] error:", err);
    return NextResponse.json({ error: "Ошибка обновления прав пользователя" }, { status: 500 });
  }
}
