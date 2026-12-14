import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Globe2,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { queryNewsList } from "@/lib/news-queries";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

const STATS = [
  { value: "12 лет", label: "на рынке туризма" },
  { value: "48 стран", label: "в географии маршрутов" },
  { value: "15 000+", label: "довольных гостей" },
  { value: "4.9 / 5", label: "средняя оценка туров" },
];

const PILLARS = [
  {
    icon: Compass,
    title: "Авторские маршруты",
    text: "Каждую программу мы сначала проходим сами: отбираем лучшие тропы, панорамные локации и уютные отели без туристической суеты.",
  },
  {
    icon: ShieldCheck,
    title: "Надёжность и забота",
    text: "Официальный туроператор (РТО 024819). Опытные аттестованные гиды, прозрачные договоры и поддержка путешественников 24/7.",
  },
  {
    icon: BookOpen,
    title: "Живой журнал о туризме",
    text: "Публикуем свежие новости индустрии, сезонные гиды, чек-листы и рассказы из экспедиций. Обсуждайте материалы в комментариях!",
  },
];

export default async function HomePage() {
  const latestNews = await queryNewsList({ sort: "desc", limit: 3 });

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-night text-white">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-altai.jpg"
            alt="Горная долина и бирюзовая река на закате"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/65 to-night/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-night/20" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-stone-100 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Туристическая компания и онлайн-журнал
            </span>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Открывайте новые горизонты вместе с нами
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-200 sm:text-lg">
              «Горизонт Трэвел» организует авторские туры и экспедиции по самым живописным уголкам
              России и мира — от зимнего Байкала и вулканов Камчатки до осеннего Киото и побережья
              Амальфи.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/news"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-accent-dark"
              >
                <span>Читать новости</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contacts"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <MapPin className="h-4 w-4" />
                <span>О компании и контакты</span>
              </Link>
            </div>
          </div>

          {/* Статистика */}
          <div className="mt-16 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-stone-300 sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* О САЙТЕ И КОМПАНИИ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              О компании и портале
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              Путешествия, к которым хочется возвращаться в воспоминаниях
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-muted">
              ООО «Горизонт Трэвел» — независимая туристическая компания из Москвы, объединяющая
              опытных гидов, краеведов и тревел-редакторов. С 2014 года мы проектируем камерные
              групповые поездки и индивидуальные маршруты с вниманием к культуре, природе и
              комфорту каждого участника.
            </p>
            <p className="mt-3.5 text-base leading-relaxed text-ink-muted">
              На нашем официальном сайте вы найдёте актуальную новостную ленту о туризме, анонсы
              новых экспедиций, практические советы по сборам и подробные гиды по направлениям.
              Зарегистрированные читатели могут оставлять комментарии и общаться с редакцией.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/contacts"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-accent"
              >
                <span>Подробнее об организации</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-sand shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about-office.jpg"
                alt="Уютный офис туристической компании «Горизонт Трэвел»"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-surface/92 px-5 py-3.5 backdrop-blur-xs shadow-sm sm:right-auto">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
                    <Globe2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                      Флагманский офис
                    </p>
                    <p className="text-sm font-medium text-ink">Москва, ул. Тверская, 18</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 ключевых принципа */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-line bg-surface p-6 shadow-xs transition-colors hover:border-brand/30"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold text-ink">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{pillar.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ПОСЛЕДНИЕ 3 НОВОСТИ */}
      <section className="border-y border-line/80 bg-sand/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Журнал путешествий
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
                Последние новости
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-muted sm:text-base">
                Три самые свежие публикации о новых маршрутах, сезонных направлениях и жизни нашей
                компании.
              </p>
            </div>

            <Link
              href="/news"
              className="inline-flex items-center gap-2 rounded-full border border-brand bg-surface px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white shrink-0"
            >
              <span>Все новости</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {latestNews.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
              <p className="text-base text-ink-muted">
                Новости пока не опубликованы. Загляните чуть позже или добавьте первую публикацию в
                панели администратора.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {latestNews.map((article, idx) => (
                <NewsCard key={article.id} article={article} priority={idx === 0} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA БАННЕР */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 text-white shadow-sm sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                Готовы спланировать своё следующее путешествие?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-200 sm:text-base">
                Свяжитесь с нашими экспертами — подберём маршрут под ваши даты, темп и интересы,
                или просто заходите на чашку кофе в наш московский офис.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/contacts"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-brand transition-colors hover:bg-sand"
              >
                <span>Связаться с нами</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <span>Присоединиться</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
