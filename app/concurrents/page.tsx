"use client";

import { FormEvent, useState } from "react";
import { Trash2, UserRoundPlus } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { useStore } from "../lib/store";

export default function ConcurrentsPage() {
  const { competitors, addCompetitor, removeCompetitor } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    addCompetitor({ name: name.trim(), url: url.trim() || "Non communiqué", location: location.trim() || "Non communiqué", notes: notes.trim() || "Non communiqué" });
    setName(""); setUrl(""); setLocation(""); setNotes(""); setOpen(false);
  }

  return (
    <div className="pb-16">
      <div className="mb-6 flex items-end justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Concurrentielle</p><h1 className="mt-1 text-2xl font-bold">Concurrents</h1></div>
        <button onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white"><UserRoundPlus size={16} /> Ajouter</button>
      </div>
      {open && (
        <form onSubmit={submit} className="mb-5 grid gap-3 rounded-xl border border-[#dde6e0] bg-white p-5 sm:grid-cols-2">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du concurrent *" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Site public" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Localisation" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Informations publiques déjà connues" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
          <div className="flex gap-2 sm:col-span-2"><button className="h-10 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white">Enregistrer</button><button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[#d9e2dc] px-4 text-sm">Annuler</button></div>
        </form>
      )}
      {competitors.length === 0 ? <EmptyState title="Aucun concurrent enregistré" detail="Ajoutez uniquement des établissements dont les informations publiques ont été vérifiées." /> :
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{competitors.map((item) => (
          <article key={item.id} className="rounded-xl border border-[#dde6e0] bg-white p-5">
            <div className="flex items-start justify-between"><div><h2 className="font-bold">{item.name}</h2><p className="mt-1 text-xs text-[#738078]">{item.location}</p></div><button onClick={() => removeCompetitor(item.id)} className="rounded-md p-2 text-[#9b6969] hover:bg-[#f8eeee]" aria-label="Supprimer"><Trash2 size={16} /></button></div>
            {item.url !== "Non communiqué" && <a href={item.url} target="_blank" rel="noreferrer" className="mt-4 block break-all text-xs text-[#3e6652] hover:underline">{item.url}</a>}
            <p className="mt-4 text-sm text-[#66756d]">{item.notes}</p>
          </article>
        ))}</div>}
    </div>
  );
}
