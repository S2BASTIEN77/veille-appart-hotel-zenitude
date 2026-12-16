import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const sources = [
    {
      name: "Légifrance - Journal officiel",
      url: "https://www.legifrance.gouv.fr/rss/jorf/latest",
      type: "Flux RSS à vérifier",
      category: "reglementaire" as const,
      country: "France",
      frequency: "Tous les 2 jours",
      status: "À tester",
    },
    {
      name: "CNIL - Actualités",
      url: "https://www.cnil.fr/fr/rss.xml",
      type: "Flux RSS à vérifier",
      category: "reglementaire" as const,
      country: "France",
      frequency: "Tous les 2 jours",
      status: "À tester",
    },
  ];

  for (const source of sources) {
    await prisma.source.upsert({
      where: { id: `official-${source.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` },
      update: {},
      create: { ...source, id: `official-${source.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
