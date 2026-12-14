import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { attachSessionCookie, createSession, verifyPassword } from "@/lib/auth";
import { getFirstZodError, loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Некорректный формат запроса" }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const loginValue = parsed.data.login.toLowerCase();
    const { password } = parsed.data;

    const rows = await db
      .select()
      .from(users)
      .where(or(eq(users.username, loginValue), eq(users.email, loginValue)))
      .limit(1);

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        { error: "Неверное имя пользователя или пароль" },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Неверное имя пользователя или пароль" },
        { status: 401 }
      );
    }

    const { token, expiresAt } = await createSession(user.id);
    const res = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        isStaff: user.isStaff,
        isSuperuser: user.isSuperuser,
        avatarColor: user.avatarColor,
      },
    });
    attachSessionCookie(res, token, expiresAt, req);
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Ошибка входа. Попробуйте позже." },
      { status: 500 }
    );
  }
}
