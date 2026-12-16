import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { collectSource } from "../../lib/collect";

const sourceSchema = z.object({
  name: z.string().trim().min(1).max(200),
  url: z.string().url(),
  type: z.string().trim().min(1).max(100),
  category: z.enum(["commerciale", "concurrentielle", "technologique", "reglementaire"]),
  country: z.string().trim().max(100).default("Non communiqué"),
  frequency: z.string().trim().max(100).default("Tous les 2 jours"),
});

export async function GET() {
  const sources = await prisma.source.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ sources });
}

export async function POST(request: NextRequest) {
  const parsed = sourceSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Données de source invalides." }, { status: 400 });
  const source = await prisma.source.create({ data: parsed.data });
  return NextResponse.json({ source }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const { id } = await request.json();
  if (typeof id !== "string") return NextResponse.json({ error: "Identifiant manquant." }, { status: 400 });
  try {
    const result = await collectSource(id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Échec de la collecte." }, { status: 502 });
  }
}
