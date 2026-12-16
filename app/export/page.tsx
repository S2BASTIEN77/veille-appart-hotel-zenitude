"use client";

import { useStore } from "../lib/store";
import { Download, FileSpreadsheet, Printer } from "lucide-react";

export default function ExportPage() {
  const { items, observations, decisions, sources } = useStore();

  async function exportExcel() {
    const XLSX = await import("xlsx");
    const rows = items.map((item) => ({
      "Titre original": item.title,
      "Extrait original": item.excerpt,
      Auteur: item.author,
      Source: item.source,
      "Lien": item.sourceUrl,
      "Date de publication": item.publishedAt,
      "Date de collecte": item.collectedAt,
      Pays: item.country,
      "Veille": item.watch,
      "Externalité": item.externality,
      "Score de fiabilité": item.reliability ?? "À noter",
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows.length ? rows : [{ "Informations": "Aucune donnée enregistrée" }]), "Informations");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(observations), "Terrain");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(decisions), "Décisions");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(sources), "Sources");
    XLSX.writeFile(workbook, "zenitude-veille.xlsx");
  }

  return (
    <div className="pb-16">
      <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Données</p><h1 className="mt-1 text-2xl font-bold">Export</h1></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article className="rounded-xl border border-[#dde6e0] bg-white p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4ef] text-[#4d6959]"><FileSpreadsheet size={19} /></div><h2 className="mt-4 font-bold">Données Excel</h2><p className="mt-1 min-h-10 text-sm text-[#718078]">Informations, terrain, décisions et sources.</p><button onClick={exportExcel} className="mt-4 flex h-10 items-center gap-2 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white"><Download size={15} /> Télécharger .xlsx</button></article>
        <article className="rounded-xl border border-[#dde6e0] bg-white p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4ef] text-[#4d6959]"><Printer size={19} /></div><h2 className="mt-4 font-bold">Sélection en PDF</h2><p className="mt-1 min-h-10 text-sm text-[#718078]">Utiliser l&apos;impression du navigateur pour enregistrer au format PDF.</p><button onClick={() => window.print()} className="mt-4 flex h-10 items-center gap-2 rounded-lg border border-[#d9e2dc] px-4 text-sm font-semibold"><Printer size={15} /> Ouvrir l&apos;impression</button></article>
        <article className="rounded-xl border border-[#dde6e0] bg-white p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4ef] text-[#4d6959]"><Download size={19} /></div><h2 className="mt-4 font-bold">Historique des collectes</h2><p className="mt-1 min-h-10 text-sm text-[#718078]">L&apos;historique technique sera disponible avec la base PostgreSQL.</p><button disabled className="mt-4 h-10 rounded-lg border border-[#d9e2dc] px-4 text-sm text-[#9aa49f]">Non communiqué</button></article>
      </div>
    </div>
  );
}
