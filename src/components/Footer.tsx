import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-night text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* О компании */}
          <div className="space-y-4 lg:col-span-1">
            <Logo variant="light" />
            <p className="text-sm leading-relaxed text-stone-400">
              Создаём продуманные авторские путешествия и экспедиции по России и миру с 2014 года.
              Делимся проверенными маршрутами и свежими новостями туризма.
            </p>
          </div>

          {/* Навигация */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-stone-400">
              Разделы сайта
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Главная страница
                </Link>
              </li>
              <li>
                <Link href="/news" className="transition-colors hover:text-white">
                  Лента новостей
                </Link>
              </li>
              <li>
                <Link href="/contacts" className="transition-colors hover:text-white">
                  О компании и контакты
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Личный кабинет / Вход
                </Link>
              </li>
            </ul>
          </div>

          {/* Контакты */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-stone-400">
              Контакты
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>125009, г. Москва, ул. Тверская, д. 18, корп. 1, офис 405</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <a href="tel:+74951234567" className="hover:text-white">
                  +7 (495) 123-45-67
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <a href="mailto:info@gorizont-travel.ru" className="hover:text-white">
                  info@gorizont-travel.ru
                </a>
              </li>
            </ul>
          </div>

          {/* Режим работы */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-stone-400">
              Режим работы
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p>Пн–Пт: 09:00 – 20:00</p>
                  <p>Сб: 10:00 – 18:00</p>
                  <p className="text-stone-400">Вс: выходной</p>
                </div>
              </li>
            </ul>
            <p className="mt-4 text-xs text-stone-400">
              Реестровый номер туроператора: РТО 024819
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-stone-400 sm:flex-row sm:items-center">
          <p>© {year} ООО «Горизонт Трэвел». Все права защищены.</p>
          <p>ИНН 7703418920 · ОГРН 1147746821034</p>
        </div>
      </div>
    </footer>
  );
}
