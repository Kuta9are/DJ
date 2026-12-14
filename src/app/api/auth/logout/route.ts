import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  deleteSessionByToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      await deleteSessionByToken(token);
    }
    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res, req);
    return res;
  } catch (err) {
    console.error("Logout error:", err);
    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res, req);
    return res;
  }
}
