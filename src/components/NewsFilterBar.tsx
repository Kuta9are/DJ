"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Calendar,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { NEWS_CATEGORIES } from "@/lib/format";

interface NewsFilterBarProps {
  initialQuery: string;
  initialCategory: string;
  initialDateFrom: string;
  initialDateTo: string;
  initialSort: "asc" | "desc";
  totalCount: number;
}

function isoDateDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function NewsFilterBar({
  initialQuery,
  initialCategory,
  initialDateFrom,
  initialDateTo,
  initialSort,
  totalCount,
}: NewsFilterBarProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "Все");
  const [dateFrom, setDateFrom] = useState(initialDateFrom);
  const [dateTo, setDateTo] = useState(initialDateTo);
  const [sort, setSort] = useState<"asc" | "desc">(initialSort);
  const [showDateFilters, setShowDateFilters] = useState(
    Boolean(initialDateFrom || initialDateTo)
  );



  function pushFilters(next: {
    q?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    sort?: "asc" | "desc";
  }) {
    const qVal = next.q ?? query;
    const catVal = next.category ?? category;
    const fromVal = next.dateFrom ?? dateFrom;
    const toVal = next.dateTo ?? dateTo;
    const sortVal = next.sort ?? sort;

    const params = new URLSearchParams();
    if (qVal.trim()) params.set("q", qVal.trim());
    if (catVal && catVal !== "Все") params.set("category", catVal);
    if (fromVal) params.set("dateFrom", fromVal);
    if (toVal) params.set("dateTo", toVal);
    if (sortVal === "asc") params.set("sort", "asc");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/news?${qs}` : "/news", { scroll: false });
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushFilters({ q: query });
  }

  function handleToggleSort() {
    const nextSort = sort === "desc" ? "asc" : "desc";
    setSort(nextSort);
    pushFilters({ sort: nextSort });
  }

  function handleCategoryClick(cat: string) {
    setCategory(cat);
    pushFilters({ category: cat });
  }

  function handlePreset(days: number | null) {
    if (days === null) {
      setDateFrom("");
      setDateTo("");
      pushFilters({ dateFrom: "", dateTo: "" });
    } else {
      const from = isoDateDaysAgo(days);
      setDateFrom(from);
      setDateTo("");
      pushFilters({ dateFrom: from, dateTo: "" });
    }
  }

  function handleReset() {
    setQuery("");
    setCategory("Все");
    setDateFrom("");
    setDateTo("");
    setSort("desc");
    startTransition(() => {
      router.push("/news", { scroll: false });
    });
  }

  const hasActiveFilters = Boolean(
    query.trim() || (category && category !== "Все") || dateFrom || dateTo || sort === "asc"
  );

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      {/* Верхний ряд: поиск + кнопка фильтра по дате + сортировка */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form onSubmit={handleSearchSubmit} className="relative flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск новостей по названию..."
              aria-label="Поиск новостей по названию"
              className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-soft focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="shrink-0 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
          >
            Найти
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDateFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              showDateFilters || dateFrom || dateTo
                ? "border-brand/40 bg-brand-light text-brand"
                : "border-line bg-surface text-ink-muted hover:bg-sand hover:text-ink"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>По дате</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSort}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-60 cursor-pointer"
            title="Переключить порядок сортировки по дате публикации"
          >
            {sort === "desc" ? (
              <>
                <ArrowDownWideNarrow className="h-4 w-4 text-accent" />
                <span>Сначала новые</span>
              </>
            ) : (
              <>
                <ArrowUpNarrowWide className="h-4 w-4 text-accent" />
                <span>Сначала старые</span>
              </>
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-sand hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Сбросить</span>
            </button>
          )}
        </div>
      </div>

      {/* Раскрываемый блок фильтрации по дате публикации */}
      {showDateFilters && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line/80 bg-canvas p-3.5 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-ink-soft">
              <Calendar className="h-3.5 w-3.5" />
              Период:
            </span>
            {[
              { label: "Всё время", days: null },
              { label: "7 дней", days: 7 },
              { label: "30 дней", days: 30 },
              { label: "90 дней", days: 90 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePreset(preset.days)}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-brand hover:text-brand cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <label className="flex items-center gap-1.5 text-xs text-ink-muted">
              <span>От</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  pushFilters({ dateFrom: e.target.value });
                }}
                className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs text-ink-muted">
              <span>До</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  pushFilters({ dateTo: e.target.value });
                }}
                className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}

      {/* Категории + счётчик */}
      <div className="mt-4 flex flex-col gap-3 border-t border-line/70 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Все", ...NEWS_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-brand text-white"
                    : "bg-sand text-ink-muted hover:bg-sand-dark hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-ink-soft shrink-0">
          {isPending ? "Обновление списка..." : `Найдено публикаций: ${totalCount}`}
        </p>
      </div>
    </div>
  );
}
