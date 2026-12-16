"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Archive, BarChart3, Building2, Download, FileText, LayoutDashboard,
  Radio, Search, Settings2, ShieldCheck, Smartphone, Users,
  MessageCircle, Send, X,
} from "lucide-react";
import { FormEvent, ReactNode, useRef, useState } from "react";
import { useStore } from "../lib/store";

const navigation = [
  { href: "/", label: "Accueil", icon: LayoutDashboard },
  { href: "/commerciale", label: "Commerciale", icon: BarChart3 },
  { href: "/concurrentielle", label: "Concurrentielle", icon: Building2 },
  { href: "/technologique", label: "Technologique", icon: Settings2 },
  { href: "/reglementaire", label: "Réglementaire", icon: ShieldCheck },
];

const tools = [
  { href: "/terrain", label: "Saisie terrain", icon: Smartphone },
  { href: "/concurrents", label: "Concurrents", icon: Users },
  { href: "/sources", label: "Sources", icon: Radio },
  { href: "/archives", label: "Archives", icon: Archive },
  { href: "/decisions", label: "Décisions", icon: FileText },
  { href: "/export", label: "Exports", icon: Download },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "assistant" | "user"; text: string }>>([
    { role: "assistant" as const, text: "Bonjour. Je peux vous aider à naviguer dans les veilles et consulter les données déjà enregistrées." },
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { items, sources, decisions, competitors, observations } = useStore();

  function search(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) router.push(`/archives?q=${encodeURIComponent(query.trim())}`);
  }

  function sendChat(event: FormEvent) {
    event.preventDefault();
    const text = chatQuery.trim();
    if (!text) return;
    const lower = text.toLowerCase();
    let answer = "Je ne dispose pas d'une réponse vérifiée pour cette demande. Utilisez les filtres ou consultez les sources enregistrées.";
    if (/(navigation|aller|ouvrir|page|menu)/.test(lower)) {
      answer = "Les espaces sont accessibles depuis la barre supérieure : Accueil, Commerciale, Concurrentielle, Technologique, Réglementaire, puis les outils Sources, Archives et Décisions.";
    } else if (/(source|collect|flux)/.test(lower)) {
      answer = `${sources.length} source${sources.length > 1 ? "s" : ""} enregistrée${sources.length > 1 ? "s" : ""}. Pour vérifier une collecte, ouvrez Sources puis utilisez le bouton Collecter. Les sources peuvent avoir le statut À tester, Fonctionnelle ou En échec.`;
    } else if (/(information|archive|article|publication)/.test(lower)) {
      answer = `${items.length} information${items.length > 1 ? "s" : ""} enregistrée${items.length > 1 ? "s" : ""}. L'onglet Archives permet de rechercher, filtrer et ajouter une note manuelle de fiabilité.`;
    } else if (/(décision|decision)/.test(lower)) {
      answer = `${decisions.length} fiche${decisions.length > 1 ? "s" : ""} de décision enregistrée${decisions.length > 1 ? "s" : ""}. La saisie, le responsable et le statut restent entièrement humains.`;
    } else if (/(terrain|observation|retour)/.test(lower)) {
      answer = `${observations.length} observation${observations.length > 1 ? "s" : ""} terrain enregistrée${observations.length > 1 ? "s" : ""}. La page Saisie terrain permet d'ajouter une date, une catégorie et une description exacte.`;
    } else if (/concurrent/.test(lower)) {
      answer = `${competitors.length} concurrent${competitors.length > 1 ? "s" : ""} enregistré${competitors.length > 1 ? "s" : ""}. La liste n'est pas présaisie ; elle doit être créée à partir d'informations publiques vérifiées.`;
    } else if (/(fiabilité|fiabilite|score|noter)/.test(lower)) {
      answer = "Le score se calcule uniquement à partir des cinq notes saisies par un utilisateur : Auteur, Date, Sources, Propos et Intention. Chaque critère va de 0 à 2, demi-points compris.";
    } else if (/(rgpd|sécurité|securite|confidentiel)/.test(lower)) {
      answer = "Les données internes doivent être limitées, sécurisées et conservées selon la politique validée par l'établissement. Une base centralisée PostgreSQL doit être configurée avant une mise en production.";
    }
    setMessages((old) => [...old, { role: "user", text }, { role: "assistant", text: answer }]);
    setChatQuery("");
  }

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-[#18352f]">
      <header className="sticky top-0 z-50 border-b border-[#ddd5c4] bg-[rgba(255,254,250,.96)] backdrop-blur-xl">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-[76px] items-center gap-5">
            <Link href="/" className="flex shrink-0 items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-full border border-[#c9a96a]/50 bg-[#15372f] text-lg font-bold text-[#e5d3a5] shadow-[0_8px_22px_rgba(21,55,47,.12)]">Z</div>
              <div className="hidden sm:block">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#15372f]">Zenitude</p>
                <p className="mt-0.5 text-xs text-[#7c8177]">Narbonne-Centre</p>
              </div>
            </Link>

            <nav className="flex flex-1 items-center justify-center gap-1">
              {navigation.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex h-11 items-center gap-2 rounded-full px-3 text-[13px] font-semibold transition-all xl:px-4 ${active ? "bg-[#15372f] text-white shadow-[0_8px_20px_rgba(21,55,47,.16)]" : "text-[#647268] hover:bg-[#efe9da] hover:text-[#15372f]"}`}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    <span className="hidden xl:inline">{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <form onSubmit={search} className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8d9287]" size={15} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher" className="h-10 w-36 rounded-full border border-[#ded8c9] bg-[#faf8f2] pl-9 pr-3 text-sm lg:w-44" />
              </form>
              <Link href="/terrain" className="hidden h-10 items-center rounded-full bg-[#c9a96a] px-4 text-sm font-bold text-[#15372f] shadow-[0_8px_18px_rgba(201,169,106,.16)] sm:flex">+ Observer</Link>
              <div className="grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-[#ede4d2] text-xs font-bold text-[#15372f] shadow-sm">RH</div>
            </div>
          </div>

          <nav className="no-scrollbar flex h-12 items-center gap-1 overflow-x-auto border-t border-[#eee9dc]">
            {tools.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href} className={`flex h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-xs font-semibold transition ${active ? "border-[#c9a96a] text-[#15372f]" : "border-transparent text-[#7a8178] hover:text-[#15372f]"}`}>
                  <Icon size={14} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main>
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">{children}</div>
      </main>

      {chatOpen ? (
        <section className="fixed bottom-5 right-4 z-[70] flex h-[520px] max-h-[calc(100vh-40px)] w-[calc(100vw-32px)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[#dcd3be] bg-[#fffefa] shadow-[0_24px_70px_rgba(21,55,47,.22)]">
          <header className="flex h-16 items-center justify-between border-b border-[#eee9dc] bg-[#15372f] px-4 text-white">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#c9a96a] text-[#15372f]"><MessageCircle size={17} /></div>
              <div><p className="text-sm font-bold">Assistant du site</p><p className="text-[10px] text-[#bed0c5]">Navigation et données enregistrées</p></div>
            </div>
            <button onClick={() => setChatOpen(false)} className="grid h-8 w-8 place-items-center rounded-full text-[#d7e1da] hover:bg-white/10" aria-label="Fermer le chat"><X size={17} /></button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div key={index} className={`max-w-[88%] rounded-2xl px-3.5 py-3 text-xs leading-5 ${message.role === "assistant" ? "mr-auto rounded-tl-md bg-[#edf1e9] text-[#41564b]" : "ml-auto rounded-tr-md bg-[#15372f] text-white"}`}>
                {message.text}
              </div>
            ))}
          </div>

          <div className="border-t border-[#eee9dc] p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto">
              {["Combien d'informations ?", "Voir les sources", "Comment noter ?"].map((prompt) => (
                <button key={prompt} onClick={() => { setChatQuery(prompt); setTimeout(() => inputRef.current?.focus(), 0); }} className="shrink-0 rounded-full border border-[#ded8c9] px-2.5 py-1.5 text-[10px] font-semibold text-[#607167] hover:border-[#c9a96a]">{prompt}</button>
              ))}
            </div>
            <form onSubmit={sendChat} className="flex gap-2">
              <input ref={inputRef} value={chatQuery} onChange={(event) => setChatQuery(event.target.value)} placeholder="Posez une question..." className="h-10 min-w-0 flex-1 rounded-full border border-[#ded8c9] px-3.5 text-xs" />
              <button type="submit" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#c9a96a] text-[#15372f]" aria-label="Envoyer"><Send size={15} /></button>
            </form>
          </div>
        </section>
      ) : (
        <button onClick={() => setChatOpen(true)} className="fixed bottom-5 right-4 z-[70] flex h-14 items-center gap-2 rounded-full border-4 border-[#f7f5ef] bg-[#15372f] px-4 text-sm font-bold text-white shadow-[0_16px_40px_rgba(21,55,47,.28)] transition hover:-translate-y-0.5">
          <MessageCircle size={19} />
          <span className="hidden sm:inline">Assistant</span>
        </button>
      )}
    </div>
  );
}
