"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { useStore } from "../lib/store";

export default function ArchivesPage() {
  const { items, setReliability } = useStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [criteria, setCriteria] = useState({ auteur: "", date: "", sources: "", propos: "", intention: "" });
  const filtered = useMemo(() => items.filter((item) => !query || `${item.title} ${item.source} ${item.author} ${item.country}`.toLowerCase().includes(query.toLowerCase())), [items, query]);

  function save(itemId: string) {
    const values = Object.values(criteria).map(Number);
    if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 2)) return;
    const value = values.reduce((sum, current) => sum + current, 0);
    if (value > 10) return;
    setReliability(itemId, value);
    setEditing(null);
    setCriteria({ auteur: "", date: "", sources: "", propos: "", intention: "" });
  }

  return (
    <div className="pb-16">
      <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Historique</p><h1 className="mt-1 text-2xl font-bold">Archives</h1></div>
      <div className="mb-5 relative max-w-xl"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#87958e]" size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher dans toutes les informations" className="h-11 w-full rounded-lg border border-[#d9e2dc] bg-white pl-9 pr-3 text-sm" /></div>
      {filtered.length === 0 ? <EmptyState title="Aucune archive" detail="Toutes les publications collectées seront conservées ici sans écrasement." /> :
        <div className="space-y-3">{filtered.map((item) => <article key={item.id} className="rounded-xl border border-[#dde6e0] bg-white p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl"><div className="mb-2 flex flex-wrap gap-2"><span className="rounded-full bg-[#edf4ef] px-2 py-1 text-[11px] font-semibold text-[#55705f]">{item.watch}</span>{item.externality !== "Aucune" && <span className="rounded-full bg-[#f4efe4] px-2 py-1 text-[11px] font-semibold text-[#80683e]">{item.externality}</span>}</div><a href={item.sourceUrl} target="_blank" rel="noreferrer" className="font-bold text-[#254937] hover:underline">{item.title}</a><p className="mt-2 text-sm text-[#66756d]">{item.excerpt}</p><p className="mt-3 text-xs text-[#87938d]">{item.source} · {item.author} · {item.publishedAt} · {item.country}</p></div>
            <div className="min-w-36">
              {editing === item.id ? (
                <div className="w-52 rounded-lg border border-[#d9e2dc] p-3">
                  {([
                    ["auteur", "Auteur"], ["date", "Date"], ["sources", "Sources"], ["propos", "Propos"], ["intention", "Intention"],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="mb-2 flex items-center justify-between text-xs text-[#65766d]">
                      {label}
                      <select value={criteria[key]} onChange={(event) => setCriteria((old) => ({ ...old, [key]: event.target.value }))} className="h-8 w-16 rounded border border-[#d9e2dc] px-1">
                        <option value="">—</option><option value="0">0</option><option value="0.5">0,5</option><option value="1">1</option><option value="1.5">1,5</option><option value="2">2</option>
                      </select>
                    </label>
                  ))}
                  <div className="flex items-center justify-between border-t border-[#edf1ee] pt-2">
                    <span className="text-xs font-bold">{Object.values(criteria).every((value) => value !== "") ? `${Object.values(criteria).reduce((sum, value) => sum + Number(value), 0)}/10` : "À noter"}</span>
                    <button onClick={() => save(item.id)} className="h-8 rounded-lg bg-[#17352a] px-3 text-xs font-semibold text-white">Enregistrer</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setEditing(item.id)} className="rounded-lg border border-[#d9e2dc] px-3 py-2 text-xs font-semibold">{item.reliability === undefined ? "À noter" : `${item.reliability}/10 - Score de fiabilité`}</button>
              )}
              {item.reliabilityHistory.length > 0 && <p className="mt-2 text-[10px] text-[#87938d]">{item.reliabilityHistory.length} modification{item.reliabilityHistory.length > 1 ? "s" : ""} conservée{item.reliabilityHistory.length > 1 ? "s" : ""}</p>}
            </div>
          </div>
        </article>)}</div>}
    </div>
  );
}
