export const NEWS_CATEGORIES = [
  "Направления",
  "Экспедиции",
  "Советы",
  "Экотуризм",
  "Новости компании",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export const PRESET_IMAGES = [
  { url: "/images/news-kamchatka.jpg", label: "Камчатка — вулкан" },
  { url: "/images/news-baikal.jpg", label: "Байкал — зимний лёд" },
  { url: "/images/news-kyoto.jpg", label: "Киото — осень" },
  { url: "/images/news-cappadocia.jpg", label: "Каппадокия — шары" },
  { url: "/images/news-amalfi.jpg", label: "Амальфи — побережье" },
  { url: "/images/news-karelia.jpg", label: "Карелия — озеро" },
  { url: "/images/news-patagonia.jpg", label: "Патагония — горы" },
  { url: "/images/news-altai-road.jpg", label: "Горная дорога" },
  { url: "/images/hero-altai.jpg", label: "Алтай — долина" },
] as const;

export function formatDateRu(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeRu(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function toDatetimeLocalValue(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function pluralRu(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(count) % 100;
  const mod10 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Г";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const CYR_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh",
  щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function slugify(text: string): string {
  const lower = text.toLowerCase().trim();
  let result = "";
  for (const ch of lower) {
    if (CYR_MAP[ch] !== undefined) {
      result += CYR_MAP[ch];
    } else if (/[a-z0-9]/.test(ch)) {
      result += ch;
    } else {
      result += "-";
    }
  }
  const cleaned = result.replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 180);
  return cleaned || "novost";
}

export function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(30, Math.ceil(words / 180)));
}

export function isValidImageSrc(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/api/uploads/")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
