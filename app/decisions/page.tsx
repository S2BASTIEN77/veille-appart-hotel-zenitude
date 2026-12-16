"use client";

import { FormEvent, useState } from "react";
import EmptyState from "../components/EmptyState";
import { useStore } from "../lib/store";

export default function DecisionsPage() {
  const { decisions, addDecision } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [decision, setDecision] = useState("");
  const [responsible, setResponsible] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<"À étudier" | "En cours" | "Réalisé" | "Abandonné">("À étudier");
  const [comments, setComments] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !responsible.trim()) return;
    addDecision({ title: title.trim(), itemIds: [], decision: decision.trim() || "Non communiqué", responsible: responsible.trim(), deadline: deadline || "Non communiqué", status, comments: comments.trim() || "Non communiqué" });
    setTitle(""); setDecision(""); setResponsible(""); setDeadline(""); setComments(""); setOpen(false);
  }

  return (
    <div className="pb-16">
      <div className="mb-6 flex items-end justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Suivi humain</p><h1 className="mt-1 text-2xl font-bold">Décisions</h1></div><button onClick={() => setOpen(true)} className="h-10 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white">Nouvelle fiche</button></div>
      {open && <form onSubmit={submit} className="mb-5 grid gap-3 rounded-xl border border-[#dde6e0] bg-white p-5 md:grid-cols-2">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Intitulé de l'axe à perfectionner *" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <input required value={responsible} onChange={(e) => setResponsible(e.target.value)} placeholder="Responsable *" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <input value={decision} onChange={(e) => setDecision(e.target.value)} placeholder="Décision prise par le responsable" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm"><option>À étudier</option><option>En cours</option><option>Réalisé</option><option>Abandonné</option></select>
        <input value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Commentaires du responsable" className="h-11 rounded-lg border border-[#d9e2dc] px-3 text-sm" />
        <div className="flex gap-2 md:col-span-2"><button className="h-10 rounded-lg bg-[#17352a] px-4 text-sm font-semibold text-white">Enregistrer</button><button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[#d9e2dc] px-4 text-sm">Annuler</button></div>
      </form>}
      {decisions.length === 0 ? <EmptyState title="Aucune fiche de décision" detail="Créez une fiche exclusivement à partir d'une décision humaine. Aucune proposition automatique n'est générée." /> :
        <div className="space-y-3">{decisions.map((entry) => <article key={entry.id} className="rounded-xl border border-[#dde6e0] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-bold">{entry.title}</h2><p className="mt-1 text-xs text-[#7a8881]">{entry.responsible} · {entry.createdAt.slice(0, 10)} · Échéance : {entry.deadline}</p></div><span className="rounded-full bg-[#edf4ef] px-3 py-1 text-xs font-semibold">{entry.status}</span></div><p className="mt-4 text-sm"><strong>Décision :</strong> {entry.decision}</p><p className="mt-2 text-sm text-[#68776f]">{entry.comments}</p></article>)}</div>}
    </div>
  );
}
