"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  Inbox,
  Mail,
  MessageSquare,
  Pencil,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  formatDateRu,
  formatDateTimeRu,
  getInitials,
  NEWS_CATEGORIES,
  PRESET_IMAGES,
  toDatetimeLocalValue,
} from "@/lib/format";

type TabKey = "news" | "comments" | "users" | "messages";

interface AdminNewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  publishedAt: string;
  isPublished: boolean;
  readingMinutes: number;
  authorName: string;
  authorUsername: string;
  commentsCount: number;
}

interface AdminCommentItem {
  id: number;
  newsId: number;
  newsTitle: string;
  userId: number;
  authorName: string;
  authorUsername: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

interface AdminUserItem {
  id: number;
  username: string;
  email: string;
  fullName: string;
  isStaff: boolean;
  isSuperuser: boolean;
  avatarColor: string;
  createdAt: string;
  newsCount: number;
  commentsCount: number;
}

interface AdminMessageItem {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface OverviewStats {
  newsCount: number;
  commentsCount: number;
  usersCount: number;
  unreadMessagesCount: number;
}

interface AdminDashboardProps {
  currentUser: {
    id: number;
    username: string;
    fullName: string;
    isStaff: boolean;
    isSuperuser: boolean;
  };
  initialEditId?: number | null;
}

interface NewsFormState {
  title: string;
  category: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  publishedAt: string;
  isPublished: boolean;
}

function emptyNewsForm(): NewsFormState {
  return {
    title: "",
    category: NEWS_CATEGORIES[0],
    excerpt: "",
    content: "",
    imageUrl: PRESET_IMAGES[0].url,
    publishedAt: toDatetimeLocalValue(new Date()),
    isPublished: true,
  };
}

export function AdminDashboard({ currentUser, initialEditId }: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("news");
  const [stats, setStats] = useState<OverviewStats>({
    newsCount: 0,
    commentsCount: 0,
    usersCount: 0,
    unreadMessagesCount: 0,
  });

  const [newsList, setNewsList] = useState<AdminNewsItem[]>([]);
  const [commentsList, setCommentsList] = useState<AdminCommentItem[]>([]);
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [messagesList, setMessagesList] = useState<AdminMessageItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Модальное окно создания/редактирования новости
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<NewsFormState>(emptyNewsForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const autoOpenedEditRef = useRef(false);

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    setTimeout(() => {
      setBanner((cur) => (cur?.text === text ? null : cur));
    }, 4500);
  }, []);

  const applyAdminPayload = useCallback(
    (payload: {
      overview: OverviewStats | null;
      newsItems: AdminNewsItem[] | null;
      commentItems: AdminCommentItem[] | null;
      userItems: AdminUserItem[] | null;
      messageItems: AdminMessageItem[] | null;
    }) => {
      if (payload.overview) setStats(payload.overview);
      if (payload.newsItems) {
        setNewsList(payload.newsItems);
        if (!autoOpenedEditRef.current && initialEditId) {
          const target = payload.newsItems.find((n) => n.id === initialEditId);
          if (target) {
            setEditingId(target.id);
            setForm({
              title: target.title,
              category: target.category,
              excerpt: target.excerpt,
              content: target.content,
              imageUrl: target.imageUrl,
              publishedAt: toDatetimeLocalValue(target.publishedAt),
              isPublished: target.isPublished,
            });
            setFormError(null);
            setModalOpen(true);
          }
          autoOpenedEditRef.current = true;
        }
      }
      if (payload.commentItems) setCommentsList(payload.commentItems);
      if (payload.userItems) setUsersList(payload.userItems);
      if (payload.messageItems) setMessagesList(payload.messageItems);
    },
    [initialEditId]
  );

  const fetchAdminPayload = useCallback(async () => {
    const [ovRes, nRes, cRes, uRes, mRes] = await Promise.all([
      fetch("/api/admin/overview", { cache: "no-store" }),
      fetch("/api/admin/news", { cache: "no-store" }),
      fetch("/api/admin/comments", { cache: "no-store" }),
      fetch("/api/admin/users", { cache: "no-store" }),
      fetch("/api/admin/messages", { cache: "no-store" }),
    ]);

    return {
      overview: ovRes.ok ? ((await ovRes.json()) as OverviewStats) : null,
      newsItems: nRes.ok ? (((await nRes.json()).items ?? []) as AdminNewsItem[]) : null,
      commentItems: cRes.ok ? (((await cRes.json()).items ?? []) as AdminCommentItem[]) : null,
      userItems: uRes.ok ? (((await uRes.json()).items ?? []) as AdminUserItem[]) : null,
      messageItems: mRes.ok ? (((await mRes.json()).items ?? []) as AdminMessageItem[]) : null,
    };
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const payload = await fetchAdminPayload();
      applyAdminPayload(payload);
    } catch {
      notify("err", "Не удалось загрузить данные панели администратора");
    } finally {
      setLoading(false);
    }
  }, [applyAdminPayload, fetchAdminPayload, notify]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminPayload()
      .then((payload) => {
        if (!cancelled) applyAdminPayload(payload);
      })
      .catch(() => {
        if (!cancelled) notify("err", "Не удалось загрузить данные панели администратора");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [applyAdminPayload, fetchAdminPayload, notify]);

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyNewsForm());
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: AdminNewsItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      excerpt: item.excerpt,
      content: item.content,
      imageUrl: item.imageUrl,
      publishedAt: toDatetimeLocalValue(item.publishedAt),
      isPublished: item.isPublished,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Ошибка загрузки файла");
        return;
      }
      if (data.url) {
        setForm((prev) => ({ ...prev, imageUrl: data.url }));
      }
    } catch {
      setFormError("Не удалось загрузить изображение");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSaveNews(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const payload = {
        ...form,
        publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
      };
      const url = editingId ? `/api/admin/news/${editingId}` : "/api/admin/news";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Ошибка сохранения новости");
        return;
      }

      setModalOpen(false);
      notify("ok", editingId ? "Новость успешно обновлена" : "Новость успешно опубликована");
      await loadAll();
      router.refresh();
    } catch {
      setFormError("Ошибка соединения с сервером");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteNews(id: number, title: string) {
    if (!window.confirm(`Удалить новость «${title}»? Все комментарии к ней тоже будут удалены.`)) {
      return;
    }
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("ok", "Новость удалена");
      await loadAll();
      router.refresh();
    } else {
      notify("err", "Не удалось удалить новость");
    }
  }

  async function handleToggleComment(item: AdminCommentItem) {
    const res = await fetch(`/api/admin/comments/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: !item.isApproved }),
    });
    if (res.ok) {
      setCommentsList((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, isApproved: !c.isApproved } : c))
      );
      notify("ok", item.isApproved ? "Комментарий скрыт" : "Комментарий одобрен");
      router.refresh();
    } else {
      notify("err", "Ошибка обновления статуса комментария");
    }
  }

  async function handleDeleteComment(id: number) {
    if (!window.confirm("Удалить этот комментарий безвозвратно?")) return;
    const res = await fetch(`/api/admin/comments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCommentsList((prev) => prev.filter((c) => c.id !== id));
      setStats((s) => ({ ...s, commentsCount: Math.max(0, s.commentsCount - 1) }));
      notify("ok", "Комментарий удалён");
      router.refresh();
    } else {
      notify("err", "Не удалось удалить комментарий");
    }
  }

  async function handleToggleStaff(user: AdminUserItem) {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isStaff: !user.isStaff }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setUsersList((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isStaff: !u.isStaff } : u))
      );
      notify(
        "ok",
        !user.isStaff
          ? `Пользователю @${user.username} выдан доступ is_staff`
          : `У пользователя @${user.username} снят доступ is_staff`
      );
    } else {
      notify("err", data.error || "Не удалось изменить права");
    }
  }

  async function handleToggleMessageRead(msg: AdminMessageItem) {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (res.ok) {
      setMessagesList((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
      );
      setStats((s) => ({
        ...s,
        unreadMessagesCount: Math.max(0, s.unreadMessagesCount + (msg.isRead ? 1 : -1)),
      }));
    }
  }

  async function handleDeleteMessage(msg: AdminMessageItem) {
    if (!window.confirm("Удалить обращение?")) return;
    const res = await fetch(`/api/admin/messages/${msg.id}`, { method: "DELETE" });
    if (res.ok) {
      setMessagesList((prev) => prev.filter((m) => m.id !== msg.id));
      if (!msg.isRead) {
        setStats((s) => ({
          ...s,
          unreadMessagesCount: Math.max(0, s.unreadMessagesCount - 1),
        }));
      }
      notify("ok", "Обращение удалено");
    }
  }

  const tabs: { key: TabKey; label: string; icon: typeof FileText; badge?: number }[] = [
    { key: "news", label: "Новости", icon: FileText, badge: stats.newsCount },
    { key: "comments", label: "Комментарии", icon: MessageSquare, badge: stats.commentsCount },
    { key: "users", label: "Пользователи", icon: Users, badge: stats.usersCount },
    {
      key: "messages",
      label: "Обращения",
      icon: Inbox,
      badge: stats.unreadMessagesCount > 0 ? stats.unreadMessagesCount : undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Шапка */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-light px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent-dark">
            <ShieldCheck className="h-3.5 w-3.5" />
            {currentUser.isSuperuser ? "Суперпользователь (is_superuser)" : "Персонал (is_staff)"}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Панель администратора
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Управление новостной лентой, модерация комментариев, пользователей и входящих обращений.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-dark shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Добавить новость</span>
        </button>
      </div>

      {/* Уведомление */}
      {banner && (
        <div
          className={`mt-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            banner.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
          role="status"
        >
          <span className="flex items-center gap-2">
            {banner.type === "ok" && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            {banner.text}
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* KPI карточки */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Всего новостей", value: stats.newsCount, icon: FileText, tone: "bg-brand-light text-brand" },
          { label: "Комментариев", value: stats.commentsCount, icon: MessageSquare, tone: "bg-accent-light text-accent-dark" },
          { label: "Пользователей", value: stats.usersCount, icon: Users, tone: "bg-emerald-50 text-emerald-700" },
          { label: "Новых обращений", value: stats.unreadMessagesCount, icon: Mail, tone: "bg-amber-50 text-amber-700" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 font-serif text-3xl font-semibold text-ink">{card.value}</p>
              <p className="mt-0.5 text-xs font-medium text-ink-soft">{card.label}</p>
            </div>
          );
        })}
      </div>

      {/* Вкладки */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-brand text-white shadow-xs"
                  : "bg-surface border border-line text-ink-muted hover:bg-sand hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active ? "bg-white/20 text-white" : "bg-sand text-ink-muted"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Содержимое вкладок */}
      <div className="mt-6">
        {loading ? (
          <div className="rounded-2xl border border-line bg-surface p-12 text-center text-sm text-ink-muted">
            Загрузка данных...
          </div>
        ) : activeTab === "news" ? (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-line bg-sand/60 text-xs uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Новость</th>
                    <th className="px-4 py-3.5 font-semibold">Категория</th>
                    <th className="px-4 py-3.5 font-semibold">Автор</th>
                    <th className="px-4 py-3.5 font-semibold">Дата</th>
                    <th className="px-4 py-3.5 font-semibold">Статус</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/80">
                  {newsList.map((item) => (
                    <tr key={item.id} className="hover:bg-canvas/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-12 w-16 shrink-0 rounded-lg object-cover border border-line"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-medium text-ink">{item.title}</p>
                            <p className="mt-0.5 text-xs text-ink-soft">
                              ID #{item.id} · Комментариев: {item.commentsCount}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full bg-brand-light px-2.5 py-1 text-xs font-medium text-brand whitespace-nowrap">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted whitespace-nowrap">
                        {item.authorName}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted whitespace-nowrap">
                        {formatDateRu(item.publishedAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        {item.isPublished ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            <Check className="h-3 w-3" />
                            Опубликовано
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                            Черновик
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/news/${item.id}`}
                            className="rounded-lg border border-line p-2 text-ink-muted hover:border-brand hover:text-brand"
                            title="Открыть на сайте"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-lg border border-line p-2 text-ink-muted hover:border-brand hover:text-brand cursor-pointer"
                            title="Редактировать"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNews(item.id, item.title)}
                            className="rounded-lg border border-line p-2 text-ink-muted hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Удалить"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {newsList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-ink-muted">
                        Новостей пока нет. Нажмите «Добавить новость», чтобы создать первую.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === "comments" ? (
          <div className="space-y-3">
            {commentsList.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-12 text-center text-sm text-ink-muted">
                Комментариев пока нет.
              </div>
            ) : (
              commentsList.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl border bg-surface p-5 shadow-xs ${
                    c.isApproved ? "border-line" : "border-amber-200 bg-amber-50/40"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-ink">{c.authorName}</span>
                        <span className="text-ink-soft">@{c.authorUsername}</span>
                        <span className="text-ink-soft">·</span>
                        <span className="text-ink-soft">{formatDateTimeRu(c.createdAt)}</span>
                        {!c.isApproved && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            Скрыт
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-muted">
                        К новости:{" "}
                        <Link
                          href={`/news/${c.newsId}`}
                          className="font-medium text-brand hover:underline"
                        >
                          {c.newsTitle}
                        </Link>
                      </p>
                      <p className="pt-1 text-sm leading-relaxed text-ink">{c.content}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleComment(c)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-brand hover:text-brand cursor-pointer"
                      >
                        {c.isApproved ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            Скрыть
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Показать
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Удалить
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : activeTab === "users" ? (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-line bg-sand/60 text-xs uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Пользователь</th>
                    <th className="px-4 py-3.5 font-semibold">Email</th>
                    <th className="px-4 py-3.5 font-semibold">Права</th>
                    <th className="px-4 py-3.5 font-semibold">Активность</th>
                    <th className="px-4 py-3.5 font-semibold">Регистрация</th>
                    {currentUser.isSuperuser && (
                      <th className="px-4 py-3.5 text-right font-semibold">Управление</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/80">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-canvas/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                            style={{ backgroundColor: u.avatarColor }}
                          >
                            {getInitials(u.fullName)}
                          </span>
                          <div>
                            <p className="font-medium text-ink">{u.fullName}</p>
                            <p className="text-xs text-ink-soft">@{u.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">{u.email}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {u.isSuperuser && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-semibold text-accent-dark">
                              <ShieldCheck className="h-3 w-3" />
                              is_superuser
                            </span>
                          )}
                          {u.isStaff && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-semibold text-brand">
                              <Shield className="h-3 w-3" />
                              is_staff
                            </span>
                          )}
                          {!u.isStaff && !u.isSuperuser && (
                            <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs text-ink-muted">
                              Пользователь
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted">
                        Статей: {u.newsCount} · Комм.: {u.commentsCount}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted whitespace-nowrap">
                        {formatDateRu(u.createdAt)}
                      </td>
                      {currentUser.isSuperuser && (
                        <td className="px-4 py-3.5 text-right">
                          {u.id === currentUser.id || u.isSuperuser ? (
                            <span className="text-xs text-ink-soft">—</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleToggleStaff(u)}
                              className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-brand hover:text-brand cursor-pointer"
                            >
                              {u.isStaff ? "Снять is_staff" : "Выдать is_staff"}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messagesList.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-12 text-center text-sm text-ink-muted">
                Входящих обращений пока нет.
              </div>
            ) : (
              messagesList.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl border bg-surface p-5 shadow-xs ${
                    m.isRead ? "border-line" : "border-brand/40 bg-brand-light/20"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!m.isRead && (
                          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                            Новое
                          </span>
                        )}
                        <h3 className="font-sans text-sm font-semibold text-ink">{m.subject}</h3>
                      </div>
                      <p className="text-xs text-ink-soft">
                        От: <span className="font-medium text-ink-muted">{m.name}</span> ({m.email}
                        {m.phone ? `, ${m.phone}` : ""}) · {formatDateTimeRu(m.createdAt)}
                      </p>
                      <p className="pt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">
                        {m.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMessageRead(m)}
                        className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-brand hover:text-brand cursor-pointer"
                      >
                        {m.isRead ? "Отметить непрочитанным" : "Прочитано"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(m)}
                        className="rounded-lg border border-line bg-surface p-1.5 text-ink-muted hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        title="Удалить"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Модальное окно создания / редактирования новости */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {editingId ? "Редактировать новость" : "Новая публикация"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-ink-soft hover:bg-sand hover:text-ink cursor-pointer"
                aria-label="Закрыть окно"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveNews} className="mt-5 space-y-5">
              <div>
                <label className="block text-xs font-medium text-ink-muted">Заголовок *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Например: Весенний треккинг по горам Дагестана"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-ink-muted">Категория *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted">
                    Дата публикации
                  </label>
                  <input
                    type="datetime-local"
                    value={form.publishedAt}
                    onChange={(e) => setForm((f) => ({ ...f, publishedAt: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none"
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                      className="h-4 w-4 accent-brand"
                    />
                    <span>Опубликовать</span>
                  </label>
                </div>
              </div>

              {/* Изображение: загрузка файла / URL / галерея */}
              <div className="rounded-2xl border border-line bg-canvas p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                    <ImagePlus className="h-4 w-4 text-accent" />
                    Изображение новости *
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand/30 bg-surface px-3 py-1.5 text-xs font-medium text-brand hover:bg-brand-light">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? "Загрузка..." : "Загрузить файл"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="/images/news-baikal.jpg или https://..."
                  className="mt-2.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                />

                {/* Быстрый выбор из встроенной галереи */}
                <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-9">
                  {PRESET_IMAGES.map((img) => {
                    const selected = form.imageUrl === img.url;
                    return (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, imageUrl: img.url }))}
                        title={img.label}
                        className={`overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                          selected ? "border-accent scale-105" : "border-transparent opacity-80 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img.url} alt={img.label} className="aspect-square w-full object-cover" />
                      </button>
                    );
                  })}
                </div>

                {form.imageUrl && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.imageUrl}
                      alt="Предпросмотр"
                      className="h-40 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  Краткое описание (отображается в ленте новостей) *
                </label>
                <textarea
                  required
                  rows={2}
                  maxLength={500}
                  value={form.excerpt}
                  onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                  placeholder="2–3 предложения, передающие суть новости..."
                  className="mt-1.5 w-full resize-y rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted">
                  Полное содержание новости *{" "}
                  <span className="font-normal text-ink-soft">
                    (поддерживаются абзацы и подзаголовки с «## »)
                  </span>
                </label>
                <textarea
                  required
                  rows={8}
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  placeholder="Подробный текст статьи..."
                  className="mt-1.5 w-full resize-y rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm leading-relaxed text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink-muted hover:bg-sand hover:text-ink cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? "Сохранение..."
                    : editingId
                    ? "Сохранить изменения"
                    : "Создать новость"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
