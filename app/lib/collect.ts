import crypto from "crypto";
import Parser from "rss-parser";
import { prisma } from "./prisma";

export function fingerprint(item: { sourceUrl: string; title: string }) {
  return crypto.createHash("sha256").update(`${item.sourceUrl.trim()}|${item.title.trim().toLowerCase()}`).digest("hex");
}

export async function collectSource(sourceId: string) {
  const source = await prisma.source.findUnique({ where: { id: sourceId } });
  if (!source || !source.active) throw new Error("Source introuvable ou désactivée.");

  const run = await prisma.collectionRun.create({
    data: { sourceId, status: "en_cours" },
  });

  try {
    const url = new URL(source.url);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Protocole non autorisé.");

    const feed = await new Parser({
      timeout: 15000,
      headers: { "User-Agent": "Zenitude-Strategic-Watch/1.0" },
    }).parseURL(url.toString());

    let created = 0;
    let duplicated = 0;
    for (const entry of (feed.items ?? []).slice(0, 100)) {
      const item = {
        title: entry.title?.trim() || "Non communiqué",
        excerpt: entry.contentSnippet?.trim() || entry.content?.trim() || "Non communiqué",
        author: entry.creator?.trim() || entry.author?.trim() || "Non communiqué",
        sourceName: feed.title?.trim() || "Non communiqué",
        sourceUrl: entry.link?.trim() || url.toString(),
        publishedAt: entry.isoDate?.trim() || entry.pubDate?.trim() || "Non communiqué",
        country: "Non communiqué",
        watch: source.category,
        externality: "Aucune",
      };
      const key = fingerprint(item);
      try {
        await prisma.item.create({
          data: { ...item, sourceId: source.id, fingerprint: key },
        });
        created++;
      } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
          duplicated++;
        } else {
          throw error;
        }
      }
    }

    await prisma.collectionRun.update({
      where: { id: run.id },
      data: { status: "réussie", finishedAt: new Date(), itemsCreated: created, itemsDuplicated: duplicated },
    });
    await prisma.source.update({
      where: { id: source.id },
      data: { status: "Fonctionnelle", lastSuccessAt: new Date() },
    });
    return { status: "réussie", itemsCreated: created, itemsDuplicated: duplicated };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Échec de la collecte.";
    await prisma.collectionRun.update({
      where: { id: run.id },
      data: { status: "échouée", finishedAt: new Date(), errorMessage: message },
    });
    await prisma.source.update({
      where: { id: source.id },
      data: { status: "En échec" },
    });
    throw new Error(message);
  }
}
