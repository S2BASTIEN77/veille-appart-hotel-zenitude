"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Archive, AlertCircle, CheckCircle2, Clock3, Radio } from "lucide-react";
import { useStore } from "./lib/store";

export default function Home() {
  const { items, sources, decisions, hydrated } = useStore();
  const [now, setNow] = useState<number | null>(null);
  const [period, setPeriod] = useState<7 | 30 | 365>(30);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setNow(Date.now()));
    return () => cancelAnimationFrame(frame);
  }, []);

  const periodMs = period * 24 * 60 * 60 * 1000;
  const newItems = now === null ? 0 : items.filter((item) => now - new Date(item.collectedAt).getTime() < 2 * 24 * 60 * 60 * 1000).length;
  const failedSources = sources.filter((source) => source.status === "En échec").length;
  const scored = items.filter((item) => item.reliability !== undefined).length;
  const unscored = items.length - scored;
  const inProgress = decisions.filter((decision) => decision.status === "En cours").length;
  const successfulSources = sources.map((source) => source.lastSuccess).filter((value) => value !== "Non communiqué");
  const filteredItems = now === null ? [] : items.filter((item) => now - new Date(item.collectedAt).getTime() <= periodMs);

  const watches = [
    ["Commerciale", "commerciale"],
    ["Concurrentielle", "concurrentielle"],
    ["Technologique", "technologique"],
    ["Réglementaire", "reglementaire"],
  ] as const;

  const cards = [
    { label: "Nouveautés", value: newItems, icon: Clock3, tone: "text-[#8a6740]", href: "/archives" },
    { label: "Informations collectées", value: items.length, icon: Archive, tone: "text-[#426958]", href: "/archives" },
    { label: "Informations à noter", value: unscored, icon: AlertCircle, tone: "text-[#9b7440]", href: "/archives" },
    { label: "Décisions en cours", value: inProgress, icon: CheckCircle2, tone: "text-[#4c7182]", href: "/decisions" },
  ];

  const crossReliability = [
    { label: "Non notées", count: filteredItems.filter((item) => item.reliability === undefined).length },
    { label: "0 à 4,9", count: filteredItems.filter((item) => item.reliability !== undefined && item.reliability < 5).length },
    { label: "5 à 7,9", count: filteredItems.filter((item) => item.reliability !== undefined && item.reliability >= 5 && item.reliability < 8).length },
    { label: "8 à 10", count: filteredItems.filter((item) => item.reliability !== undefined && item.reliability >= 8).length },
  ];

  const crossSources = sources.map((source) => ({
    name: source.name,
    status: source.status,
    count: filteredItems.filter((item) => item.source === source.name).length,
  }));

  const recentData = period === 365
    ? Array.from({ length: 12 }, (_, index) => {
        if (now === null) return { label: "", count: 0 };
        const date = new Date(now);
        date.setMonth(date.getMonth() - (11 - index));
        const year = date.getFullYear();
        const month = date.getMonth();
        const count = filteredItems.filter((item) => {
          const itemDate = new Date(item.collectedAt);
          return itemDate.getFullYear() === year && itemDate.getMonth() === month;
        }).length;
        return { label: date.toLocaleDateString("fr-FR", { month: "short" }), count };
      })
    : Array.from({ length: period }, (_, index) => {
        if (now === null) return { label: "", count: 0 };
        const date = new Date(now - (period - index - 1) * 24 * 60 * 60 * 1000);
        const count = filteredItems.filter((item) => new Date(item.collectedAt).toDateString() === date.toDateString()).length;
        return { label: date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }), count };
      });

  const timelineMax = Math.max(...recentData.map((entry) => entry.count), 1);

  return (
    <div className="pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78877f]">Vue d&apos;ensemble</p>
          <h1 className="mt-1 text-2xl font-bold text-[#1b3026]">Tableau de bord</h1>
        </div>
        <div className="flex rounded-full border border-[#ded8c9] bg-[#fffefa] p-1">
          {([7, 30, 365] as const).map((days) => (
            <button key={days} onClick={() => setPeriod(days)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${period === days ? "bg-[#15372f] text-white" : "text-[#738078] hover:text-[#15372f]"}`}>
              {days === 365 ? "12 mois" : `${days} jours`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone, href }) => (
          <Link key={label} href={href} className="rounded-xl border border-[#dfdacb] bg-[#fffefa] p-5 shadow-[0_12px_28px_rgba(40,55,48,.05)] transition hover:-translate-y-0.5 hover:border-[#c9a96a]">
            <div className="flex items-center justify-between">
              <span className={`rounded-lg bg-[#f2f5f3] p-2 ${tone}`}><Icon size={19} /></span>
              <span className="text-3xl font-bold text-[#1c3328]">{hydrated ? value : "—"}</span>
            </div>
            <p className="mt-4 text-sm font-medium text-[#67766e]">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-[#dfdacb] bg-[#fffefa] p-5">
          <h2 className="text-sm font-bold">Répartition des veilles</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {watches.map(([label, key]) => {
              const count = items.filter((item) => item.watch === key).length;
              return (
                <div key={key} className="rounded-lg border border-[#eee9dc] p-4">
                  <div className="flex items-center justify-between"><span className="text-sm text-[#67766e]">{label}</span><strong>{count}</strong></div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eee9dc]"><div className="h-full rounded-full bg-[#789082]" style={{ width: items.length ? `${count / items.length * 100}%` : "0%" }} /></div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-[#dfdacb] bg-[#fffefa] p-5">
          <h2 className="text-sm font-bold">Etat des collectes</h2>
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-[#67766e]"><Radio size={16} /> Sources en échec</span><strong>{failedSources}</strong></div>
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-[#67766e]"><CheckCircle2 size={16} /> Informations notées</span><strong>{scored}</strong></div>
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-[#67766e]"><Clock3 size={16} /> Dernière collecte</span><strong className="text-xs">{successfulSources.at(-1) ?? "Non communiqué"}</strong></div>
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-[#dfdacb] bg-[#fffefa] p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a8060]">Croisement</p>
          <h2 className="mt-1 text-sm font-bold">Veilles × fiabilité</h2>
          <div className="mt-5 space-y-4">
            {crossReliability.map((entry) => {
              const max = Math.max(...crossReliability.map((item) => item.count), 1);
              return (
                <div key={entry.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs"><span className="text-[#65756d]">{entry.label}</span><strong>{entry.count}</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#eee9dc]"><div className="h-full rounded-full bg-[#6f927f] transition-all duration-500" style={{ width: `${entry.count / max * 100}%` }} /></div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-[#dfdacb] bg-[#fffefa] p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a8060]">Croisement</p>
          <h2 className="mt-1 text-sm font-bold">Sources × informations</h2>
          <div className="mt-5 max-h-52 space-y-3 overflow-y-auto pr-1">
            {crossSources.length === 0 ? <p className="text-sm text-[#7a8881]">Aucune source enregistrée.</p> : crossSources.map((entry) => (
              <div key={entry.name} className="flex items-center gap-3 rounded-lg border border-[#eee9dc] px-3 py-2.5">
                <div className={`h-2.5 w-2.5 rounded-full ${entry.status === "Fonctionnelle" ? "bg-[#6f927f]" : entry.status === "En échec" ? "bg-[#b66d64]" : "bg-[#c9a96a]"}`} />
                <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{entry.name}</p><p className="text-[10px] text-[#89958e]">{entry.status}</p></div>
                <strong className="text-sm">{entry.count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-5 rounded-xl border border-[#dfdacb] bg-[#fffefa] p-5">
        <div className="flex items-start justify-between">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a8060]">Évolution</p><h2 className="mt-1 text-sm font-bold">Informations collectées dans le temps</h2></div>
          <span className="text-[10px] font-semibold text-[#89958e]">Derniers {period === 365 ? "12 mois" : `${period} jours`}</span>
        </div>
        <div className="mt-6 flex h-36 items-end gap-2">
          {recentData.map((entry, index) => (
            <div key={`${entry.label}-${index}`} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <div className="relative w-full max-w-10 rounded-t-md bg-[#15372f] transition-all duration-500 group-hover:bg-[#c9a96a]" style={{ height: `${entry.count / timelineMax * 100}%`, minHeight: entry.count ? "8px" : "2px" }}>
                <span className="absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-[#18352f] px-1.5 py-0.5 text-[9px] text-white group-hover:block">{entry.count}</span>
              </div>
              {recentData.length <= 7 || index % 2 === 0 ? <span className="mt-2 text-[9px] text-[#89958e]">{entry.label}</span> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-xl border border-dashed border-[#ccd7d1] bg-[#fafcfb] p-6 text-center">
        <p className="text-sm font-semibold text-[#4d6257]">Aucune donnée fictive n&apos;est affichée</p>
        <p className="mt-1 text-xs text-[#7a8881]">Les graphiques utilisent uniquement les données enregistrées dans l&apos;application.</p>
      </section>
    </div>
  );
}
