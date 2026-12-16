"use client";
import { FormEvent, useState } from "react";
import { useStore, WatchType } from "../lib/store";

export default function TerrainPage() {
  const { observations, addObservation } = useStore();
  const [date, setDate] = useState("");
  const [person, setPerson] = useState("");
  const [category, setCategory] = useState<WatchType>("commerciale");
  const [description, setDescription] = useState("");
  const [context, setContext] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!date || !description.trim()) return;
    addObservation({ date, person: person.trim() || "Non communiqué", category, description: description.trim(), context: context.trim() || "Non communiqué" });
    setDate(""); setPerson(""); setDescription(""); setContext("");
  }

  return (
    <div className="pb-16">
      <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Collecte terrain</p><h1 className="mt-1 text-2xl font-bold">Saisie terrain</h1></div>
      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <form onSubmit={submit} className="rounded-xl border border-[#dde6e0] bg-white p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#617069]">Date *<input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#d9e2dc] px-3 text-sm font-normal" /></label>
            <label className="text-xs font-semibold text-[#617069]">Nom ou fonction (facultatif)<input value={person} onChange={(e) => setPerson(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#d9e2dc] px-3 text-sm font-normal" /></label>
            <label className="text-xs font-semibold text-[#617069] sm:col-span-2">Catégorie de veille<select value={category} onChange={(e) => setCategory(e.target.value as WatchType)} className="mt-2 h-11 w-full rounded-lg border border-[#d9e2dc] px-3 text-sm font-normal"><option value="commerciale">Commerciale</option><option value="concurrentielle">Concurrentielle</option><option value="technologique">Technologique</option><option value="reglementaire">Réglementaire</option></select></label>
            <label className="text-xs font-semibold text-[#617069] sm:col-span-2">Description exacte de l&apos;observation *<textarea required rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-2 w-full resize-y rounded-lg border border-[#d9e2dc] px-3 py-3 text-sm font-normal" /></label>
            <label className="text-xs font-semibold text-[#617069] sm:col-span-2">Source ou contexte<textarea rows={3} value={context} onChange={(e) => setContext(e.target.value)} className="mt-2 w-full resize-y rounded-lg border border-[#d9e2dc] px-3 py-3 text-sm font-normal" /></label>
          </div>
          <button className="mt-5 h-11 rounded-lg bg-[#17352a] px-5 text-sm font-semibold text-white">Enregistrer l&apos;observation</button>
        </form>
        <aside className="h-fit rounded-xl border border-[#dde6e0] bg-white p-5"><h2 className="text-sm font-bold">Observations enregistrées</h2><div className="mt-4 space-y-3">{observations.length === 0 ? <p className="text-sm text-[#7a8881]">Aucune observation enregistrée.</p> : observations.map((item) => <article key={item.id} className="rounded-lg border border-[#edf1ee] p-3"><p className="text-xs text-[#7a8881]">{item.date} · {item.category}</p><p className="mt-2 text-sm">{item.description}</p></article>)}</div></aside>
      </div>
    </div>
  );
}
