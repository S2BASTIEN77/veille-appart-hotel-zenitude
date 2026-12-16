"use client";

import { Archive, AlertCircle, CheckCircle2, Clock3, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "./lib/store";

export default function Home() {
  const { items, sources, decisions, hydrated } = useStore();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // Le timestamp est volontairement calculé après l'hydratation navigateur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
  }, []);
  const newItems = now === null ? 0 : items.filter((item) => now - new Date(item.collectedAt).getTime() < 2 * 24 * 60 * 60 * 1000).length;
  const failedSources = sources.filter((source) => source.status === "En échec").length;
  const scored = items.filter((item) => item.reliability !== undefined).length;
  const unscored = items.length - scored;
  const inProgress = decisions.filter((decision) => decision.status === "En cours").length;
  const watches = [
    ["Commerciale", "commerciale"],
    ["Concurrentielle", "concurrentielle"],
    ["Technologique", "technologique"],
    ["Réglementaire", "reglementaire"],
  ] as const;

  const cards = [
    { label: "Nouveautés", value: newItems, icon: Clock3, tone: "text-[#8a6740]" },
    { label: "Informations collectées", value: items.length, icon: Archive, tone: "text-[#426958]" },
    { label: "Informations à noter", value: unscored, icon: AlertCircle, tone: "text-[#9b7440]" },
    { label: "Décisions en cours", value: inProgress, icon: CheckCircle2, tone: "text-[#4c7182]" },
  ];

  return (
    <div className="pb-16">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Vue d&apos;ensemble</p>
        <h1 className="mt-1 text-2xl font-bold text-[#1b3026]">Tableau de bord</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border border-[#dde6e0] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className={`rounded-lg bg-[#f2f5f3] p-2 ${tone}`}><Icon size={19} /></span>
              <span className="text-3xl font-bold text-[#1c3328]">{hydrated ? value : "—"}</span>
            </div>
            <p className="mt-4 text-sm font-medium text-[#67766e]">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-[#dde6e0] bg-white p-5">
          <h2 className="text-sm font-bold">Répartition des veilles</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {watches.map(([label, key]) => (
              <div key={key} className="rounded-lg border border-[#edf1ee] p-4">
                <div className="flex items-center justify-between"><span className="text-sm text-[#67766e]">{label}</span><strong>{items.filter((item) => item.watch === key).length}</strong></div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#edf1ee]"><div className="h-full rounded-full bg-[#789082]" style={{ width: items.length ? `${items.filter((item) => item.watch === key).length / items.length * 100}%` : "0%" }} /></div>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-xl border border-[#dde6e0] bg-white p-5">
          <h2 className="text-sm font-bold">Etat des collectes</h2>
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-[#67766e]"><Radio size={16} /> Sources en échec</span><strong>{failedSources}</strong></div>
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-[#67766e]"><CheckCircle2 size={16} /> Informations notées</span><strong>{scored}</strong></div>
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-[#67766e]"><Clock3 size={16} /> Dernière collecte</span><strong className="text-xs">Non communiqué</strong></div>
          </div>
        </section>
      </div>
      <section className="mt-5 rounded-xl border border-dashed border-[#ccd7d1] bg-[#fafcfb] p-8 text-center">
        <p className="text-sm font-semibold text-[#4d6257]">Aucune donnée fictive n&apos;est affichée</p>
        <p className="mt-1 text-xs text-[#7a8881]">Les compteurs proviennent uniquement des informations enregistrées dans l&apos;application.</p>
      </section>
    </div>
  );
}
