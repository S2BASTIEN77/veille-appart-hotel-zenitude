import { NextRequest, NextResponse } from "next/server";
import Parser from "rss-parser";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");
  const category = request.nextUrl.searchParams.get("category");
  if (!url || !category) {
    return NextResponse.json({ error: "Adresse URL ou catégorie manquante." }, { status: 400 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return NextResponse.json({ error: "Adresse URL invalide." }, { status: 400 });
  }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return NextResponse.json({ error: "Seules les adresses HTTP ou HTTPS sont autorisées." }, { status: 400 });
  }

  try {
    const parser = new Parser({
      timeout: 15000,
      headers: { "User-Agent": "Zenitude-Strategic-Watch/1.0" },
    });
    const feed = await parser.parseURL(parsedUrl.toString());
    const items = (feed.items ?? []).slice(0, 100).map((entry) => ({
      title: entry.title?.trim() || "Non communiqué",
      excerpt: entry.contentSnippet?.trim() || entry.content?.trim() || "Non communiqué",
      author: entry.creator?.trim() || entry.author?.trim() || "Non communiqué",
      source: feed.title?.trim() || "Non communiqué",
      sourceUrl: entry.link?.trim() || parsedUrl.toString(),
      publishedAt: entry.isoDate?.trim() || entry.pubDate?.trim() || "Non communiqué",
      country: "Non communiqué",
      watch: category,
      externality: "Aucune",
    }));
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "La collecte a échoué : flux indisponible ou format non reconnu." }, { status: 502 });
  }
}
