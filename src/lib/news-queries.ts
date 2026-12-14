import { and, asc, desc, eq, gte, ilike, lte, ne, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { comments, news, users } from "@/db/schema";

export interface NewsSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  imageUrl: string;
  publishedAt: Date;
  readingMinutes: number;
  isPublished: boolean;
  authorId: number;
  authorName: string;
  authorUsername: string;
  authorAvatarColor: string;
  commentsCount: number;
}

export interface NewsDetail extends NewsSummary {
  content: string;
  updatedAt: Date;
}

export interface CommentItem {
  id: number;
  newsId: number;
  userId: number;
  content: string;
  isApproved: boolean;
  createdAt: Date;
  authorName: string;
  authorUsername: string;
  authorAvatarColor: string;
  authorIsStaff: boolean;
  authorIsSuperuser: boolean;
}

export interface NewsFilterParams {
  q?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: "asc" | "desc";
  limit?: number;
  includeDrafts?: boolean;
}

function parseDateStart(value?: string): Date | null {
  if (!value) return null;
  const match = /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
  if (!match) return null;
  const d = new Date(`${value.trim()}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseDateEnd(value?: string): Date | null {
  if (!value) return null;
  const match = /^\d{4}-\d{2}-\d{2}$/.test(value.trim());
  if (!match) return null;
  const d = new Date(`${value.trim()}T23:59:59.999Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function queryNewsList(params: NewsFilterParams = {}): Promise<NewsSummary[]> {
  const conditions: SQL[] = [];

  if (!params.includeDrafts) {
    conditions.push(eq(news.isPublished, true));
  }

  const trimmedQuery = params.q?.trim();
  if (trimmedQuery) {
    const escaped = trimmedQuery.replace(/[%_\\]/g, (m) => `\\${m}`);
    conditions.push(ilike(news.title, `%${escaped}%`));
  }

  const trimmedCategory = params.category?.trim();
  if (trimmedCategory && trimmedCategory !== "Все") {
    conditions.push(eq(news.category, trimmedCategory));
  }

  const fromDate = parseDateStart(params.dateFrom);
  if (fromDate) {
    conditions.push(gte(news.publishedAt, fromDate));
  }

  const toDate = parseDateEnd(params.dateTo);
  if (toDate) {
    conditions.push(lte(news.publishedAt, toDate));
  }

  const orderExpr = params.sort === "asc" ? asc(news.publishedAt) : desc(news.publishedAt);

  const baseQuery = db
    .select({
      id: news.id,
      title: news.title,
      slug: news.slug,
      excerpt: news.excerpt,
      category: news.category,
      imageUrl: news.imageUrl,
      publishedAt: news.publishedAt,
      readingMinutes: news.readingMinutes,
      isPublished: news.isPublished,
      authorId: users.id,
      authorName: users.fullName,
      authorUsername: users.username,
      authorAvatarColor: users.avatarColor,
      commentsCount: sql<number>`(
        SELECT count(*)::int FROM ${comments}
        WHERE ${comments.newsId} = ${news.id} AND ${comments.isApproved} = true
      )`,
    })
    .from(news)
    .innerJoin(users, eq(news.authorId, users.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(orderExpr, desc(news.id));

  if (params.limit && params.limit > 0) {
    return baseQuery.limit(params.limit);
  }

  return baseQuery;
}

export async function queryNewsById(
  id: number,
  includeDrafts = false
): Promise<NewsDetail | null> {
  const conditions: SQL[] = [eq(news.id, id)];
  if (!includeDrafts) {
    conditions.push(eq(news.isPublished, true));
  }

  const rows = await db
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
      readingMinutes: news.readingMinutes,
      isPublished: news.isPublished,
      authorId: users.id,
      authorName: users.fullName,
      authorUsername: users.username,
      authorAvatarColor: users.avatarColor,
      commentsCount: sql<number>`(
        SELECT count(*)::int FROM ${comments}
        WHERE ${comments.newsId} = ${news.id} AND ${comments.isApproved} = true
      )`,
    })
    .from(news)
    .innerJoin(users, eq(news.authorId, users.id))
    .where(and(...conditions))
    .limit(1);

  return rows[0] ?? null;
}

export async function queryCommentsForNews(newsId: number): Promise<CommentItem[]> {
  return db
    .select({
      id: comments.id,
      newsId: comments.newsId,
      userId: comments.userId,
      content: comments.content,
      isApproved: comments.isApproved,
      createdAt: comments.createdAt,
      authorName: users.fullName,
      authorUsername: users.username,
      authorAvatarColor: users.avatarColor,
      authorIsStaff: users.isStaff,
      authorIsSuperuser: users.isSuperuser,
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(and(eq(comments.newsId, newsId), eq(comments.isApproved, true)))
    .orderBy(desc(comments.createdAt), desc(comments.id));
}

export async function queryRelatedNews(excludeId: number, limit = 3): Promise<NewsSummary[]> {
  return db
    .select({
      id: news.id,
      title: news.title,
      slug: news.slug,
      excerpt: news.excerpt,
      category: news.category,
      imageUrl: news.imageUrl,
      publishedAt: news.publishedAt,
      readingMinutes: news.readingMinutes,
      isPublished: news.isPublished,
      authorId: users.id,
      authorName: users.fullName,
      authorUsername: users.username,
      authorAvatarColor: users.avatarColor,
      commentsCount: sql<number>`(
        SELECT count(*)::int FROM ${comments}
        WHERE ${comments.newsId} = ${news.id} AND ${comments.isApproved} = true
      )`,
    })
    .from(news)
    .innerJoin(users, eq(news.authorId, users.id))
    .where(and(eq(news.isPublished, true), ne(news.id, excludeId)))
    .orderBy(desc(news.publishedAt))
    .limit(limit);
}
