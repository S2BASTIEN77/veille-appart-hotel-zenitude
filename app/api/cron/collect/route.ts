import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";
import { collectSource } from "../../../lib/collect";

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Accès non autorisé." }, { status: 401 });
  }

  const sources = await prisma.source.findMany({ where: { active: true } });
  const results = [];
  for (const source of sources) {
    try {
      results.push({ sourceId: source.id, ...(await collectSource(source.id)) });
    } catch (error) {
      results.push({
        sourceId: source.id,
        status: "échouée",
        errorMessage: error instanceof Error ? error.message : "Échec de la collecte.",
      });
    }
  }
  return NextResponse.json({ startedAt: new Date().toISOString(), results });
}
