"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, LogIn, UserPlus } from "lucide-react";

interface AuthFormProps {
  nextUrl: string;
}

export function LoginForm({ nextUrl }: AuthFormProps) {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Не удалось выполнить вход");
        return;
      }
      router.push(nextUrl || "/");
      router.refresh();
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(user: string, pass: string) {
    setLogin(user);
    setPassword(pass);
    setError(null);
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-7 shadow-sm sm:p-9">
      <div className="text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
          <LogIn className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">Вход в аккаунт</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Войдите, чтобы оставлять комментарии и участвовать в обсуждениях.
        </p>
      </div>

      {error && (
        <div
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="login-input" className="block text-xs font-medium text-ink-muted">
            Имя пользователя или Email
          </label>
          <input
            id="login-input"
            type="text"
            autoComplete="username"
            required
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="admin или traveler@example.ru"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        <div>
          <label htmlFor="password-input" className="block text-xs font-medium text-ink-muted">
            Пароль
          </label>
          <div className="relative mt-1.5">
            <input
              id="password-input"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-3.5 pr-10 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft hover:text-ink cursor-pointer"
              aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand py-3 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
        >
          {submitting ? "Выполняется вход..." : "Войти"}
        </button>
      </form>

      {/* Подсказка с тестовыми аккаунтами */}
      <div className="mt-6 rounded-2xl border border-line/80 bg-sand/70 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
          <KeyRound className="h-3.5 w-3.5 text-accent" />
          Тестовые учётные записи
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          <button
            type="button"
            onClick={() => fillDemo("admin", "Admin123!")}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-left transition-colors hover:border-brand cursor-pointer"
          >
            <span className="block font-semibold text-ink">Администратор</span>
            <span className="text-ink-soft">admin / Admin123!</span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo("traveler", "Travel123!")}
            className="rounded-xl border border-line bg-surface px-3 py-2 text-left transition-colors hover:border-brand cursor-pointer"
          >
            <span className="block font-semibold text-ink">Пользователь</span>
            <span className="text-ink-soft">traveler / Travel123!</span>
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Ещё нет аккаунта?{" "}
        <Link
          href={nextUrl && nextUrl !== "/" ? `/register?next=${encodeURIComponent(nextUrl)}` : "/register"}
          className="font-semibold text-brand hover:text-accent"
        >
          Зарегистрироваться
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm({ nextUrl }: AuthFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          fullName,
          email,
          password,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Не удалось завершить регистрацию");
        return;
      }
      router.push(nextUrl || "/");
      router.refresh();
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-7 shadow-sm sm:p-9">
      <div className="text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-light text-accent-dark">
          <UserPlus className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">Регистрация</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Присоединяйтесь к сообществу путешественников «Горизонт Трэвел».
        </p>
      </div>

      {error && (
        <div
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="reg-fullname" className="block text-xs font-medium text-ink-muted">
            Имя и фамилия
          </label>
          <input
            id="reg-fullname"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Анна Сергеева"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        <div>
          <label htmlFor="reg-username" className="block text-xs font-medium text-ink-muted">
            Имя пользователя (логин, латиница)
          </label>
          <input
            id="reg-username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="anna_travel"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-medium text-ink-muted">
            Электронная почта
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="anna@example.ru"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-medium text-ink-muted">
            Пароль (минимум 6 символов)
          </label>
          <div className="relative mt-1.5">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Придумайте пароль"
              className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-3.5 pr-10 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft hover:text-ink cursor-pointer"
              aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-medium text-ink-muted">
            Подтверждение пароля
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Повторите пароль"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand py-3 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
        >
          {submitting ? "Создаём аккаунт..." : "Создать аккаунт"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Уже зарегистрированы?{" "}
        <Link
          href={nextUrl && nextUrl !== "/" ? `/login?next=${encodeURIComponent(nextUrl)}` : "/login"}
          className="font-semibold text-brand hover:text-accent"
        >
          Войти
        </Link>
      </p>
    </div>
  );
}
