"use client";

import { FormEvent, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { useStore, WatchType } from "../lib/store";

export default function SourcesPage() {
  const { sources, addSource, removeSource, setSourceStatus, addItem } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState("Flux RSS");
  const [category, setCategory] = useState<WatchType>("commerciale");
  const [country, setCountry] = useState("");
  const [frequency, setFrequency] = useState("Tous les 2 jours");
  const [collecting, setCollecting] = useState(false);
  const [collectionMessage, setCollectionMessage] = useState("");

  async function collectSource(sourceUrl: string, category: WatchType) {
    setCollecting(true);
    setCollectionMessage("");
    try {
      const response = await fetch(`/api/collect?url=${encodeURIComponent(sourceUrl)}&category=${encodeURIComponent(category)}`);
      const data = await response.json();
      if (!response.ok) {
        const source = sources.find((entry) => entry.url === sourceUrl);
        if (source) setSourceStatus(source.id, "En échec");
        setCollectionMessage(data.error ?? "Échec de la collecte.");
        return;
      }
      const source = sources.find((entry) => entry.url === sourceUrl);
      if (source) setSourceStatus(source.id, "Fonctionnelle", new Date().toLocaleString("fr-FR"));
      for (const item of data.items ?? []) {
        addItem(item);
      }
      setCollectionMessage(`${data.items?.length ?? 0} nouvelle(s) publication(s) conservée(s).`);
    } catch {
      setCollectionMessage("Échec de la collecte.");
    } finally {
      setCollecting(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !url.trim()) return;
    addSource({ name: name.trim(), url: url.trim(), type, category, country: country.trim() || "Non communiqué", frequency });
    setName(""); setUrl(""); setCountry(""); setOpen(false);
  }

  return (
    <div className="pb-16">
      <div className="mb-6 flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#788787]">Collecte</p><h1 className="mt-1 text-2xl font-bold">Sources</h1></div><button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white"><Plus size={16} /> Ajouter une source</button></div>
      {collectionMessage && <p className="mb-4 rounded-lg border border-[#dde6e0] bg-white px-4 py-3 text-sm">{collectionMessage}</p>}
      {open && <form onSubmit={submit} className="mb-5 grid gap-3 rounded-xl border border-[#dde6e0] bg-white p-5 md:grid-cols-3">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom *" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <input required type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Adresse URL *" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm md:col-span-2" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm"><option>Flux RSS</option><option>API autorisée</option><option>Publication officielle</option><option>Accès public</option><option>Source terrain</option></select>
        <select value={category} onChange={(e) => setCategory(e.target.value as WatchType)} className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm"><option value="commerciale">Commerciale</option><option value="concurrentielle">Concurrentielle</option><option value="technologique">Technologique</option><option value="reglementaire">Réglementaire</option></select>
        <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Pays" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm"><option>Tous les 2 jours</option><option>Hebdomadaire</option><option>Mensuelle</option></select>
        <div className="flex gap-2 md:col-span-3"><button className="h-10 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white">Enregistrer</button><button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[#d9e2dc] px-4 text-sm">Annuler</button></div>
      </form>}
      {sources.length === 0 ? <EmptyState title="Aucune source enregistrée" detail="Ajoutez une source RSS ou autorisée avant de lancer une collecte." /> :
        <div className="overflow-hidden rounded-xl border border-[#dde6e0] bg-white"><table className="w-full text-left text-sm"><thead className="bg-[#f7f9f8] text-xs uppercase text-[#718078]"><tr><th className="px-5 py-3">Source</th><th className="px-5 py-3">Catégorie</th><th className="px-5 py-3">Statut</th><th className="px-5 py-3">Dernière réussite</th><th></th></tr></thead><tbody>{sources.map((source) => <tr key={source.id} className="border-t border-[#edf1ee]"><td className="px-5 py-4"><strong>{source.name}</strong><a href={source.url} target="_blank" rel="noreferrer" className="mt-1 block max-w-sm truncate text-xs text-[#5a7567]">{source.url}</a></td><td className="px-5 py-4 text-xs">{source.category}</td><td className="px-5 py-4"><span className="rounded-full bg-[#f3f5f4] px-2 py-1 text-xs">{source.status}</span></td><td className="px-5 py-4 text-xs">{source.lastSuccess}</td><td className="px-5 py-4"><div className="flex gap-1"><button disabled={collecting} onClick={() => collectSource(source.url, source.category)} className="rounded-md border border-[#d9e2dc] px-2 py-1.5 text-xs disabled:opacity-50">Collecter</button><button onClick={() => removeSource(source.id)} className="p-2 text-[#9b6969]" aria-label="Supprimer"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>}
    </div>
  );
}
