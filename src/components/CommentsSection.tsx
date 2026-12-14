"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, MessageCircle, Send, ShieldCheck, Trash2 } from "lucide-react";
import { formatDateTimeRu, getInitials, pluralRu } from "@/lib/format";

export interface ClientComment {
  id: number;
  newsId: number;
  userId: number;
  content: string;
  createdAt: string;
  authorName: string;
  authorUsername: string;
  authorAvatarColor: string;
  authorIsStaff: boolean;
  authorIsSuperuser: boolean;
}

interface CommentsSectionProps {
  newsId: number;
  initialComments: ClientComment[];
  currentUser: {
    id: number;
    username: string;
    fullName: string;
    isStaff: boolean;
    isSuperuser: boolean;
    avatarColor: string;
  } | null;
}

export function CommentsSection({
  newsId,
  initialComments,
  currentUser,
}: CommentsSectionProps) {
  const router = useRouter();
  const [items, setItems] = useState<ClientComment[]>(initialComments);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = Boolean(currentUser && (currentUser.isStaff || currentUser.isSuperuser));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = content.trim();
    if (trimmed.length < 2) {
      setError("Введите текст комментария (минимум 2 символа).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/news/${newsId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Не удалось отправить комментарий");
        return;
      }
      if (data.comment) {
        const normalized: ClientComment = {
          ...data.comment,
          createdAt:
            typeof data.comment.createdAt === "string"
              ? data.comment.createdAt
              : new Date().toISOString(),
        };
        setItems((prev) => [normalized, ...prev]);
        setContent("");
        router.refresh();
      }
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId: number) {
    if (deletingId !== null) return;
    setDeletingId(commentId);
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((c) => c.id !== commentId));
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section id="comments" className="mt-14 border-t border-line pt-12">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">
          <MessageCircle className="h-6 w-6 text-accent" />
          <span>
            {items.length}{" "}
            {pluralRu(items.length, "комментарий", "комментария", "комментариев")}
          </span>
        </h2>
      </div>

      {/* Форма добавления комментария */}
      <div className="mt-6">
        {currentUser ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
          >
            <div className="mb-3 flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: currentUser.avatarColor }}
              >
                {getInitials(currentUser.fullName)}
              </span>
              <div className="text-sm">
                <span className="font-medium text-ink">{currentUser.fullName}</span>
                <span className="ml-1.5 text-ink-soft">@{currentUser.username}</span>
              </div>
            </div>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Поделитесь впечатлениями, задайте вопрос о маршруте или оставьте отзыв..."
              className="w-full resize-y rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink placeholder:text-ink-soft focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
            />

            {error && (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {error}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-ink-soft">{content.length} / 2000</span>
              <button
                type="submit"
                disabled={submitting || content.trim().length < 2}
                className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Отправка..." : "Опубликовать комментарий"}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-sand/70 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-brand shadow-xs">
                <Lock className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">
                  Хотите оставить комментарий?
                </h3>
                <p className="mt-0.5 text-sm text-ink-muted">
                  Добавлять комментарии могут только авторизованные пользователи.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href={`/login?next=/news/${newsId}`}
                className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
              >
                Войти
              </Link>
              <Link
                href={`/register?next=/news/${newsId}`}
                className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
              >
                Регистрация
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Список комментариев */}
      <div className="mt-8 space-y-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center">
            <p className="text-sm text-ink-muted">
              Пока нет ни одного комментария. Станьте первым, кто поделится мнением!
            </p>
          </div>
        ) : (
          items.map((comment) => {
            const canDelete = Boolean(
              currentUser && (currentUser.id === comment.userId || isAdmin)
            );
            const isTeam = comment.authorIsStaff || comment.authorIsSuperuser;

            return (
              <div
                key={comment.id}
                className="rounded-2xl border border-line bg-surface p-5 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                      style={{ backgroundColor: comment.authorAvatarColor }}
                    >
                      {getInitials(comment.authorName)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-ink">
                          {comment.authorName}
                        </span>
                        <span className="text-xs text-ink-soft">@{comment.authorUsername}</span>
                        {isTeam && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                            <ShieldCheck className="h-3 w-3" />
                            {comment.authorIsSuperuser ? "Админ" : "Редакция"}
                          </span>
                        )}
                      </div>
                      <time
                        dateTime={comment.createdAt}
                        className="block text-xs text-ink-soft"
                      >
                        {formatDateTimeRu(comment.createdAt)}
                      </time>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(comment.id)}
                      disabled={deletingId === comment.id}
                      className="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 cursor-pointer"
                      title="Удалить комментарий"
                      aria-label="Удалить комментарий"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {comment.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
