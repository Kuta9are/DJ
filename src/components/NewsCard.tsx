import Link from "next/link";
import { ArrowUpRight, Calendar, Clock, MessageCircle } from "lucide-react";
import type { NewsSummary } from "@/lib/news-queries";
import { formatDateRu, getInitials, pluralRu } from "@/lib/format";

interface NewsCardProps {
  article: NewsSummary;
  priority?: boolean;
}

export function NewsCard({ article, priority = false }: NewsCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-stone-900/5">
      <Link
        href={`/news/${article.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-sand"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.imageUrl}
          alt={article.title}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-surface/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand backdrop-blur-xs shadow-xs">
          {article.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-accent" />
            <time dateTime={new Date(article.publishedAt).toISOString()}>
              {formatDateRu(article.publishedAt)}
            </time>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {article.readingMinutes} мин
          </span>
        </div>

        <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
          <Link href={`/news/${article.id}`} className="focus:outline-none">
            {article.title}
          </Link>
        </h3>

        <p className="mt-2.5 mb-5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
          {article.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/70 pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
              style={{ backgroundColor: article.authorAvatarColor }}
            >
              {getInitials(article.authorName)}
            </span>
            <span className="truncate text-xs font-medium text-ink-muted">
              {article.authorName}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className="inline-flex items-center gap-1 text-xs text-ink-soft"
              title={`${article.commentsCount} ${pluralRu(
                article.commentsCount,
                "комментарий",
                "комментария",
                "комментариев"
              )}`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {article.commentsCount}
            </span>
            <Link
              href={`/news/${article.id}`}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand transition-colors hover:text-accent"
            >
              Читать
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
