"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogIn, LogOut, Menu, ShieldCheck, UserPlus, X } from "lucide-react";
import { Logo } from "./Logo";
import { getInitials } from "@/lib/format";

export interface NavUser {
  id: number;
  username: string;
  fullName: string;
  isStaff: boolean;
  isSuperuser: boolean;
  avatarColor: string;
}

const NAV_LINKS = [
  { href: "/", label: "Главная" },
  { href: "/news", label: "Новости" },
  { href: "/contacts", label: "Контакты" },
];

export function Navbar({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = Boolean(user && (user.isStaff || user.isSuperuser));

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Логотип */}
        <Link
          href="/"
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
          onClick={() => setMobileOpen(false)}
        >
          <Logo />
        </Link>

        {/* Десктопная навигация */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Основная навигация">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand text-white shadow-xs"
                    : "text-ink-muted hover:bg-sand hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Правая часть (авторизация / профиль) */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    pathname.startsWith("/admin")
                      ? "border-accent bg-accent text-white"
                      : "border-accent/40 bg-accent-light text-accent-dark hover:bg-accent hover:text-white"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Админ-панель</span>
                </Link>
              )}

              <div
                className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3"
                title={`${user.fullName} (@${user.username})`}
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold text-white shrink-0"
                  style={{ backgroundColor: user.avatarColor }}
                >
                  {getInitials(user.fullName || user.username)}
                </span>
                <span className="max-w-[140px] truncate text-sm font-medium text-ink whitespace-nowrap">
                  {user.username}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>{loggingOut ? "Выход..." : "Выход"}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>Вход</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-brand px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-dark"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>Регистрация</span>
              </Link>
            </>
          )}
        </div>

        {/* Кнопка мобильного меню */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden items-center justify-center rounded-lg border border-line bg-surface p-2 text-ink hover:bg-sand cursor-pointer"
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Мобильное меню */}
      {mobileOpen && (
        <div className="border-t border-line bg-surface md:hidden">
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-4">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand text-white"
                      : "text-ink-muted hover:bg-sand hover:text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="my-3 border-t border-line" />

            {user ? (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-3 rounded-xl bg-sand px-3 py-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white shrink-0"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {getInitials(user.fullName || user.username)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
                    <p className="truncate text-xs text-ink-muted">
                      @{user.username}
                      {user.isSuperuser
                        ? " · Суперпользователь"
                        : user.isStaff
                        ? " · Персонал"
                        : ""}
                    </p>
                  </div>
                </div>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent-light px-4 py-2.5 text-sm font-medium text-accent-dark"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Админ-панель</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{loggingOut ? "Выход..." : "Выход"}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Вход</span>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Регистрация</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
