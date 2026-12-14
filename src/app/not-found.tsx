import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand">
        <Compass className="h-8 w-8" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        Ошибка 404
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
        Маршрут не найден
      </h1>
      <p className="mt-3 text-base text-ink-muted">
        Похоже, эта страница была перемещена или ещё не отмечена на нашей карте.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-brand px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          На главную
        </Link>
        <Link
          href="/news"
          className="rounded-full border border-line bg-surface px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          К ленте новостей
        </Link>
      </div>
    </section>
  );
}
