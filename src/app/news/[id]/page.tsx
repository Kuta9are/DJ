import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MessageCircle,
  Pencil,
  User,
} from "lucide-react";
import { getCurrentUser, hasAdminAccess } from "@/lib/auth";
import {
  queryCommentsForNews,
  queryNewsById,
  queryRelatedNews,
} from "@/lib/news-queries";
import { formatDateTimeRu, getInitials } from "@/lib/format";
import { ArticleBody } from "@/components/ArticleBody";
import { CommentsSection } from "@/components/CommentsSection";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

interface NewsDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const newsId = Number.parseInt(id, 10);
  if (!Number.isFinite(newsId)) {
    return { title: "Новость не найдена" };
  }
  const article = await queryNewsById(newsId, false);
  if (!article) {
    return { title: "Новость не найдена" };
  }
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function NewsDetailPage({ params }: NewsDetailPageProps) {
  const { id } = await params;
  const newsId = Number.parseInt(id, 10);
  if (!Number.isFinite(newsId) || newsId <= 0) {
    notFound();
  }

  const user = await getCurrentUser();
  const isAdmin = hasAdminAccess(user);

  const article = await queryNewsById(newsId, isAdmin);
  if (!article) {
    notFound();
  }

  const [commentRows, relatedNews] = await Promise.all([
    queryCommentsForNews(newsId),
    queryRelatedNews(newsId, 3),
  ]);

  const initialComments = commentRows.map((c) => ({
    id: c.id,
    newsId: c.newsId,
    userId: c.userId,
    content: c.content,
    createdAt: new Date(c.createdAt).toISOString(),
    authorName: c.authorName,
    authorUsername: c.authorUsername,
    authorAvatarColor: c.authorAvatarColor,
    authorIsStaff: c.authorIsStaff,
    authorIsSuperuser: c.authorIsSuperuser,
  }));

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Хлебные крошки и назад */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Хлебные крошки" className="flex items-center gap-2 text-xs text-ink-soft">
          <Link href="/" className="hover:text-brand">
            Главная
          </Link>
          <span>/</span>
          <Link href="/news" className="hover:text-brand">
            Новости
          </Link>
          <span>/</span>
          <span className="truncate text-ink-muted">{article.category}</span>
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link
              href={`/admin?edit=${article.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-light px-3.5 py-1.5 text-xs font-medium text-accent-dark transition-colors hover:bg-accent hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
              Редактировать
            </Link>
          )}
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-brand hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Все новости
          </Link>
        </div>
      </div>

      {/* Заголовок статьи */}
      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full bg-brand-light px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
            {article.category}
          </span>
          {!article.isPublished && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              Черновик (виден только администраторам)
            </span>
          )}
        </div>

        <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {article.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{article.excerpt}</p>

        {/* Метаданные: автор, дата публикации, время чтения, комментарии */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-4 text-sm text-ink-muted">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: article.authorAvatarColor }}
            >
              {getInitials(article.authorName)}
            </span>
            <div>
              <p className="flex items-center gap-1 text-xs text-ink-soft">
                <User className="h-3 w-3" />
                Автор
              </p>
              <p className="font-medium text-ink">{article.authorName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-accent" />
            <div>
              <p className="text-xs text-ink-soft">Дата публикации</p>
              <time
                dateTime={new Date(article.publishedAt).toISOString()}
                className="font-medium text-ink"
              >
                {formatDateTimeRu(article.publishedAt)}
              </time>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <div>
              <p className="text-xs text-ink-soft">Время чтения</p>
              <p className="font-medium text-ink">{article.readingMinutes} мин</p>
            </div>
          </div>

          <a
            href="#comments"
            className="flex items-center gap-2 transition-colors hover:text-brand sm:ml-auto"
          >
            <MessageCircle className="h-4 w-4 text-accent" />
            <span className="font-medium text-ink">{initialComments.length}</span>
          </a>
        </div>
      </header>

      {/* Главное изображение */}
      <figure className="mt-8 overflow-hidden rounded-3xl border border-line bg-sand shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.imageUrl}
          alt={article.title}
          className="aspect-[16/9] w-full object-cover"
        />
      </figure>

      {/* Полное содержание новости */}
      <div className="mx-auto mt-10 max-w-3xl">
        <ArticleBody content={article.content} />

        {/* Комментарии */}
        <CommentsSection
          newsId={article.id}
          initialComments={initialComments}
          currentUser={
            user
              ? {
                  id: user.id,
                  username: user.username,
                  fullName: user.fullName,
                  isStaff: user.isStaff,
                  isSuperuser: user.isSuperuser,
                  avatarColor: user.avatarColor,
                }
              : null
          }
        />
      </div>

      {/* Другие новости */}
      {relatedNews.length > 0 && (
        <section className="mt-20 border-t border-line pt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Читайте также
            </h2>
            <Link
              href="/news"
              className="text-sm font-semibold text-brand hover:text-accent"
            >
              Все публикации →
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedNews.map((item) => (
              <NewsCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
