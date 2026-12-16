"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import EmptyState from "./EmptyState";
import { Item, useStore, WatchType } from "../lib/store";

const labels: Record<WatchType, string> = {
  commerciale: "Veille commerciale",
  concurrentielle: "Veille concurrentielle",
  technologique: "Veille technologique",
  reglementaire: "Veille réglementaire",
};

export default function WatchPage({ watch }: { watch: WatchType }) {
  const { items } = useStore();
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");
  const [externality, setExternality] = useState("");

  const filtered = useMemo(() => items.filter((item) =>
    item.watch === watch &&
    (!query || `${item.title} ${item.source} ${item.author}`.toLowerCase().includes(query.toLowerCase())) &&
    (!country || item.country === country) &&
    (!externality || item.externality === externality)
  ), [items, watch, query, country, externality]);

  return (
    <div className="pb-16">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Veille</p>
        <h1 className="mt-1 text-2xl font-bold text-[#1b3026]">{labels[watch]}</h1>
      </div>

      <div className="mb-5 grid gap-3 rounded-xl border border-[#dfdacb] bg-[#fffefa] p-4 shadow-[0_10px_24px_rgba(40,55,48,.04)] md:grid-cols-[1fr_180px_180px_auto]">
        <label className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#87958e]" size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Mot-clé, source ou auteur" className="h-10 w-full rounded-lg border border-[#d9e2dc] pl-9 pr-3 text-sm" />
        </label>
        <select value={country} onChange={(event) => setCountry(event.target.value)} className="h-10 rounded-lg border border-[#d9e2dc] px-3 text-sm">
          <option value="">Tous les pays</option>
          {[...new Set(items.filter((item) => item.watch === watch).map((item) => item.country))].map((value) => <option key={value}>{value}</option>)}
        </select>
        <select value={externality} onChange={(event) => setExternality(event.target.value)} className="h-10 rounded-lg border border-[#d9e2dc] px-3 text-sm">
          <option value="">Toutes les externalités</option>
          <option>Politique</option><option>Ecologique</option><option>Aucune</option>
        </select>
        <div className="flex h-10 items-center gap-2 rounded-lg bg-[#edf4ef] px-3 text-xs font-semibold text-[#52695e]"><SlidersHorizontal size={15} /> {filtered.length} résultat{filtered.length > 1 ? "s" : ""}</div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState detail="Aucune information ne correspond aux filtres ou aucune information n'a encore été enregistrée." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#dde6e0] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7f9f8] text-xs uppercase tracking-wide text-[#718078]">
              <tr><th className="px-5 py-3">Titre original</th><th className="px-5 py-3">Source</th><th className="px-5 py-3">Publication</th><th className="px-5 py-3">Fiabilité</th></tr>
            </thead>
            <tbody>
              {filtered.map((item: Item) => (
                <tr key={item.id} className="border-t border-[#edf1ee]">
                  <td className="max-w-xl px-5 py-4">
                    <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#254937] hover:underline">{item.title || "Titre non communiqué"}</a>
                    {item.excerpt !== "Non communiqué" && <p className="mt-1 line-clamp-2 text-xs text-[#728078]">{item.excerpt}</p>}
                  </td>
                  <td className="px-5 py-4"><span className="block font-medium">{item.source}</span><span className="text-xs text-[#7b8881]">{item.country}</span></td>
                  <td className="px-5 py-4 text-xs">{item.publishedAt}</td>
                  <td className="px-5 py-4">{item.reliability ? <span className="rounded-full bg-[#edf4ef] px-2.5 py-1 text-xs font-bold">{item.reliability}/10</span> : <span className="text-xs text-[#8a958f]">À noter</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
