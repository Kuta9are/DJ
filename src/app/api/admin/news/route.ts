import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { comments, news, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { estimateReadingMinutes, slugify } from "@/lib/format";
import { getFirstZodError, newsPayloadSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const items = await db
      .select({
        id: news.id,
        title: news.title,
        slug: news.slug,
        excerpt: news.excerpt,
        content: news.content,
        category: news.category,
        imageUrl: news.imageUrl,
        publishedAt: news.publishedAt,
        updatedAt: news.updatedAt,
        isPublished: news.isPublished,
        readingMinutes: news.readingMinutes,
        authorId: users.id,
        authorName: users.fullName,
        authorUsername: users.username,
        commentsCount: sql<number>`(
          SELECT count(*)::int FROM ${comments} WHERE ${comments.newsId} = ${news.id}
        )`,
      })
      .from(news)
      .innerJoin(users, eq(news.authorId, users.id))
      .orderBy(desc(news.publishedAt), desc(news.id));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/admin/news error:", err);
    return NextResponse.json({ error: "Не удалось загрузить новости" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Некорректный формат запроса" }, { status: 400 });
    }

    const parsed = newsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const { title, excerpt, content, category, imageUrl, publishedAt, isPublished } = parsed.data;
    const baseSlug = slugify(title);
    const existingSlug = await db
      .select({ id: news.id })
      .from(news)
      .where(eq(news.slug, baseSlug))
      .limit(1);

    const finalSlug =
      existingSlug.length > 0
        ? `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`
        : baseSlug;

    const pubDate = publishedAt ? new Date(publishedAt) : new Date();
    const safePubDate = Number.isNaN(pubDate.getTime()) ? new Date() : pubDate;

    const [created] = await db
      .insert(news)
      .values({
        title,
        slug: finalSlug,
        excerpt,
        content,
        category,
        imageUrl,
        authorId: auth.user.id,
        publishedAt: safePubDate,
        updatedAt: new Date(),
        isPublished,
        readingMinutes: estimateReadingMinutes(content),
      })
      .returning();

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/news error:", err);
    return NextResponse.json({ error: "Не удалось создать новость" }, { status: 500 });
  }
}
