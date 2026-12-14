import type { Metadata } from "next";
import {
  Award,
  Building2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Контакты и о компании",
  description:
    "Полная информация о туристической компании ООО «Горизонт Трэвел», реквизиты, адрес офиса в Москве, телефоны и форма обратной связи.",
};

const CONTACT_CARDS = [
  {
    icon: MapPin,
    title: "Адрес офиса",
    lines: ["125009, г. Москва,", "ул. Тверская, д. 18, корп. 1, офис 405", "м. Тверская / Пушкинская (3 мин)"],
  },
  {
    icon: Phone,
    title: "Телефоны",
    lines: ["+7 (495) 123-45-67 — отдел бронирования", "+7 (800) 555-35-90 — бесплатно по РФ", "+7 (916) 700-18-24 — WhatsApp / Telegram"],
  },
  {
    icon: Mail,
    title: "Электронная почта",
    lines: ["info@gorizont-travel.ru — общие вопросы", "tours@gorizont-travel.ru — подбор туров", "press@gorizont-travel.ru — редакция сайта"],
  },
  {
    icon: Clock,
    title: "Режим работы",
    lines: ["Понедельник – Пятница: 09:00 – 20:00", "Суббота: 10:00 – 18:00", "Воскресенье: выходной (онлайн-заявки 24/7)"],
  },
];

const LEGAL_DETAILS = [
  { label: "Полное наименование", value: "Общество с ограниченной ответственностью «Горизонт Трэвел»" },
  { label: "Сокращённое наименование", value: "ООО «Горизонт Трэвел»" },
  { label: "Генеральный директор", value: "Волков Александр Сергеевич" },
  { label: "Реестровый номер туроператора", value: "РТО 024819 (Единый федеральный реестр)" },
  { label: "ИНН / КПП", value: "7703418920 / 770301001" },
  { label: "ОГРН", value: "1147746821034" },
  { label: "Юридический адрес", value: "125009, г. Москва, ул. Тверская, д. 18, корп. 1, пом. 405" },
  { label: "Финансовое обеспечение", value: "Договор страхования ответственности на 50 000 000 ₽" },
];

export default function ContactsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Заголовок */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          О компании и контакты
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          ООО «Горизонт Трэвел»
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
          Мы — российская туристическая компания и редакция онлайн-журнала о путешествиях. С 2014
          года создаём авторские маршруты, природные экспедиции и культурные туры по России, Европе,
          Азии и Южной Америке.
        </p>
      </div>

      {/* О компании + фото офиса */}
      <section className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="overflow-hidden rounded-3xl border border-line bg-sand shadow-sm lg:col-span-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/about-office.jpg"
            alt="Интерьер офиса компании «Горизонт Трэвел» в Москве"
            className="aspect-[16/11] w-full object-cover"
          />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            О нашей организации и сайте
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            Наша миссия — делать качественные, вдумчивые и безопасные путешествия доступными для
            всех, кто хочет видеть мир глубже стандартных путеводителей. В команде работают более 35
            специалистов: тревел-дизайнеры, сертифицированные горные гиды, визовые эксперты и
            авторы-путешественники.
          </p>
          <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
            Данный веб-сайт служит официальным информационным порталом компании. Здесь регулярно
            публикуются новости туризма, обзоры сезонных направлений, анонсы экспедиций и полезные
            рекомендации. Пользователи могут искать и фильтровать статьи по дате публикации,
            регистрироваться и обсуждать материалы в комментариях.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            {[
              { icon: Award, label: "Основана в 2014 г." },
              { icon: Users, label: "35+ экспертов в штате" },
              { icon: Globe2, label: "48 стран и регионов" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 text-xs font-medium text-ink"
                >
                  <Icon className="h-4 w-4 shrink-0 text-accent" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Карточки контактов */}
      <section className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CONTACT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-line bg-surface p-6 shadow-xs"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-sans text-sm font-semibold uppercase tracking-wider text-ink">
                {card.title}
              </h3>
              <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-ink-muted">
                {card.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* Форма обратной связи + схема расположения */}
      <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Стилизованная карта-схема офиса (работает офлайн без сторонних iframe) */}
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="relative h-64 w-full bg-[#e9ecea]">
              <svg
                viewBox="0 0 500 280"
                className="h-full w-full"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Схема расположения офиса на улице Тверская, 18"
              >
                <rect width="500" height="280" fill="#EAE6DC" />
                {/* Парковые зоны */}
                <rect x="30" y="30" width="120" height="80" rx="12" fill="#CFE0D2" />
                <rect x="340" y="170" width="130" height="80" rx="12" fill="#CFE0D2" />
                {/* Кварталы */}
                <rect x="180" y="30" width="100" height="75" rx="6" fill="#DDD7CA" />
                <rect x="310" y="30" width="150" height="90" rx="6" fill="#DDD7CA" />
                <rect x="30" y="150" width="140" height="95" rx="6" fill="#DDD7CA" />
                <rect x="200" y="160" width="110" height="85" rx="6" fill="#DDD7CA" />
                {/* Улицы */}
                <line x1="0" y1="132" x2="500" y2="132" stroke="#FFFFFF" strokeWidth="18" />
                <line x1="165" y1="0" x2="165" y2="280" stroke="#FFFFFF" strokeWidth="12" />
                <line x1="295" y1="0" x2="295" y2="280" stroke="#FFFFFF" strokeWidth="12" />
                <line x1="40" y1="0" x2="460" y2="280" stroke="#F6F3EC" strokeWidth="8" />
                {/* Подписи */}
                <text x="20" y="136" fontSize="11" fill="#57534E" fontWeight="600">
                  ул. Тверская
                </text>
                <text x="352" y="214" fontSize="10" fill="#3B6E5C" fontWeight="600">
                  Пушкинский сквер
                </text>
                {/* Метро */}
                <circle cx="165" cy="132" r="11" fill="#C86D51" />
                <text
                  x="165"
                  y="136"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#FFFFFF"
                  fontWeight="700"
                >
                  М
                </text>
                {/* Маркер офиса */}
                <circle cx="295" cy="132" r="22" fill="#0F4C5C" fillOpacity="0.18" />
                <circle cx="295" cy="132" r="10" fill="#0F4C5C" />
                <circle cx="295" cy="132" r="4" fill="#FFFFFF" />
                <rect x="235" y="78" width="120" height="30" rx="8" fill="#0F4C5C" />
                <text
                  x="295"
                  y="97"
                  textAnchor="middle"
                  fontSize="11"
                  fill="#FFFFFF"
                  fontWeight="600"
                >
                  Тверская, 18, к. 1
                </text>
              </svg>
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold text-ink">Как нас найти</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Выход №3 со станции метро «Тверская» или «Пушкинская». Бизнес-центр «Тверской», 4-й
                этаж, офис 405. Для гостей предусмотрена бесплатная парковка во дворе по
                предварительному звонку.
              </p>
            </div>
          </div>

          {/* Гарантии */}
          <div className="rounded-2xl border border-brand/20 bg-brand-light/60 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <h3 className="font-sans text-sm font-semibold text-brand">
                  Официальная деятельность
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Компания состоит в Едином федеральном реестре туроператоров (РТО 024819) и
                  является членом Ассоциации туроператоров России. Все путешественники застрахованы.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Официальные реквизиты */}
      <section className="mt-14 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-accent" />
          <h2 className="font-serif text-2xl font-semibold text-ink">Реквизиты организации</h2>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          {LEGAL_DETAILS.map((item) => (
            <div key={item.label} className="border-b border-line/70 pb-3">
              <dt className="text-xs font-medium uppercase tracking-wider text-ink-soft">
                {item.label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
