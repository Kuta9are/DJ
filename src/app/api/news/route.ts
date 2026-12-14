import { NextResponse } from "next/server";
import { queryNewsList } from "@/lib/news-queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const dateFrom = searchParams.get("dateFrom") ?? undefined;
    const dateTo = searchParams.get("dateTo") ?? undefined;
    const sortParam = searchParams.get("sort");
    const sort = sortParam === "asc" ? "asc" : "desc";
    const limitRaw = searchParams.get("limit");
    const limit = limitRaw ? Math.min(100, Math.max(1, Number.parseInt(limitRaw, 10) || 0)) : undefined;

    const items = await queryNewsList({
      q,
      category,
      dateFrom,
      dateTo,
      sort,
      limit,
    });

    return NextResponse.json({ items, total: items.length });
  } catch (err) {
    console.error("GET /api/news error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить список новостей" },
      { status: 500 }
    );
  }
}
