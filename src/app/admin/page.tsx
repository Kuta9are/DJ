import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser, hasAdminAccess } from "@/lib/auth";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Панель администратора",
  description: "Управление новостями, комментариями и пользователями «Горизонт Трэвел».",
};

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!hasAdminAccess(user)) {
    return (
      <section className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldAlert className="h-8 w-8" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-red-600">
          Ошибка 403
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">Доступ запрещён</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          Панель администратора доступна только пользователям с правами{" "}
          <code className="rounded bg-sand px-1.5 py-0.5 text-xs">is_staff</code> или{" "}
          <code className="rounded bg-sand px-1.5 py-0.5 text-xs">is_superuser</code>.
        </p>
        <Link
          href="/"
          className="mt-7 rounded-full bg-brand px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          Вернуться на главную
        </Link>
      </section>
    );
  }

  const sp = await searchParams;
  const editId = sp.edit ? Number.parseInt(sp.edit, 10) : null;

  return (
    <AdminDashboard
      currentUser={{
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        isStaff: user.isStaff,
        isSuperuser: user.isSuperuser,
      }}
      initialEditId={editId && Number.isFinite(editId) ? editId : null}
    />
  );
}
