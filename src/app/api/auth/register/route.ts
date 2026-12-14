import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  attachSessionCookie,
  createSession,
  hashPassword,
  pickAvatarColor,
} from "@/lib/auth";
import { getFirstZodError, registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Некорректный формат запроса" }, { status: 400 });
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const { username, fullName, email, password } = parsed.data;
    const normalizedUsername = username.toLowerCase();
    const normalizedEmail = email.toLowerCase();

    const existing = await db
      .select({ id: users.id, username: users.username, email: users.email })
      .from(users)
      .where(or(eq(users.username, normalizedUsername), eq(users.email, normalizedEmail)))
      .limit(1);

    if (existing.length > 0) {
      const conflict =
        existing[0].username === normalizedUsername
          ? "Пользователь с таким логином уже существует"
          : "Пользователь с таким email уже зарегистрирован";
      return NextResponse.json({ error: conflict }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const [created] = await db
      .insert(users)
      .values({
        username: normalizedUsername,
        fullName,
        email: normalizedEmail,
        passwordHash,
        isStaff: false,
        isSuperuser: false,
        avatarColor: pickAvatarColor(normalizedUsername),
      })
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        fullName: users.fullName,
        isStaff: users.isStaff,
        isSuperuser: users.isSuperuser,
        avatarColor: users.avatarColor,
      });

    const { token, expiresAt } = await createSession(created.id);
    const res = NextResponse.json({ user: created }, { status: 201 });
    attachSessionCookie(res, token, expiresAt, req);
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Не удалось завершить регистрацию. Попробуйте позже." },
      { status: 500 }
    );
  }
}
