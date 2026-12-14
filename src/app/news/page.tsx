import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import { queryNewsList } from "@/lib/news-queries";
import { NewsCard } from "@/components/NewsCard";
import { NewsFilterBar } from "@/components/NewsFilterBar";

export const metadata: Metadata = {
  title: "Новости туризма",
  description:
    "Лента новостей, гиды по направлениям, советы путешественникам и анонсы экспедиций компании «Горизонт Трэвел».",
};

export const dynamic = "force-dynamic";

interface NewsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    sort?: string;
  }>;
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const category = sp.category?.trim() ?? "Все";
  const dateFrom = sp.dateFrom?.trim() ?? "";
  const dateTo = sp.dateTo?.trim() ?? "";
  const sort: "asc" | "desc" = sp.sort === "asc" ? "asc" : "desc";

  const articles = await queryNewsList({
    q: q || undefined,
    category: category !== "Все" ? category : undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    sort,
  });

  const hasFilters = Boolean(q || category !== "Все" || dateFrom || dateTo);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Заголовок */}
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Редакция «Горизонт Трэвел»
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          Лента новостей
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Актуальные материалы о путешествиях, новых маршрутах, экотуризме и событиях нашей
          компании. Используйте поиск, фильтр по дате и сортировку, чтобы быстро найти нужную
          статью.
        </p>
      </div>

      {/* Панель поиска, фильтрации и сортировки */}
      <div className="mt-8">
        <NewsFilterBar
          key={`${q}|${category}|${dateFrom}|${dateTo}|${sort}`}
          initialQuery={q}
          initialCategory={category}
          initialDateFrom={dateFrom}
          initialDateTo={dateTo}
          initialSort={sort}
          totalCount={articles.length}
        />
      </div>

      {/* Сетка новостей (только краткие анонсы, без полного содержания) */}
      {articles.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface px-6 py-20 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-ink-soft">
            <Compass className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">
            Ничего не найдено
          </h2>
          <p className="mt-2 max-w-md text-sm text-ink-muted">
            {hasFilters
              ? "По заданным параметрам поиска и фильтрации публикации отсутствуют. Попробуйте изменить запрос или сбросить фильтры."
              : "В ленте пока нет опубликованных новостей."}
          </p>
          {hasFilters && (
            <Link
              href="/news"
              className="mt-6 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
            >
              Показать все новости
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, idx) => (
            <NewsCard key={article.id} article={article} priority={idx < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
