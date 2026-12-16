"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type WatchType = "commerciale" | "concurrentielle" | "technologique" | "reglementaire";

export type Item = {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  collectedAt: string;
  country: string;
  watch: WatchType;
  externality: "Aucune" | "Politique" | "Ecologique";
  reliability?: number;
  reliabilityHistory: { value: number; date: string }[];
};

export type Competitor = { id: string; name: string; url: string; location: string; notes: string };
export type Source = { id: string; name: string; url: string; type: string; category: WatchType; country: string; frequency: string; status: "À tester" | "Fonctionnelle" | "En échec"; lastSuccess: string };
export type Observation = { id: string; date: string; person: string; category: WatchType; description: string; context: string; createdAt: string };
export type Decision = { id: string; title: string; itemIds: string[]; decision: string; responsible: string; createdAt: string; deadline: string; status: "À étudier" | "En cours" | "Réalisé" | "Abandonné"; comments: string };

type Store = {
  items: Item[];
  competitors: Competitor[];
  sources: Source[];
  observations: Observation[];
  decisions: Decision[];
  domains: string[];
  hydrated: boolean;
  addItem: (item: Omit<Item, "id" | "collectedAt" | "reliabilityHistory">) => void;
  setReliability: (id: string, value: number) => void;
  addCompetitor: (value: Omit<Competitor, "id">) => void;
  removeCompetitor: (id: string) => void;
  addSource: (value: Omit<Source, "id" | "status" | "lastSuccess">) => void;
  removeSource: (id: string) => void;
  addObservation: (value: Omit<Observation, "id" | "createdAt">) => void;
  addDecision: (value: Omit<Decision, "id" | "createdAt">) => void;
};

const StoreContext = createContext<Store | null>(null);
const STORAGE_KEY = "zenitude-veille-data-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [domains, setDomains] = useState(["Accueil", "Hébergement", "Services", "Prix", "Commercialisation", "Technologie", "Conformité", "Environnement"]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        setItems(data.items ?? []);
        setCompetitors(data.competitors ?? []);
        setSources(data.sources ?? []);
        setObservations(data.observations ?? []);
        setDecisions(data.decisions ?? []);
        setDomains(data.domains ?? ["Accueil", "Hébergement", "Services", "Prix", "Commercialisation", "Technologie", "Conformité", "Environnement"]);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, competitors, sources, observations, decisions, domains }));
  }, [hydrated, items, competitors, sources, observations, decisions, domains]);

  const addItem = (value: Omit<Item, "id" | "collectedAt" | "reliabilityHistory">) =>
    setItems((old) => [{ ...value, id: crypto.randomUUID(), collectedAt: new Date().toISOString(), reliabilityHistory: [] }, ...old]);
  const setReliability = (id: string, value: number) =>
    setItems((old) => old.map((item) => item.id === id ? { ...item, reliability: value, reliabilityHistory: [...item.reliabilityHistory, { value, date: new Date().toISOString() }] } : item));
  const addCompetitor = (value: Omit<Competitor, "id">) => setCompetitors((old) => [{ ...value, id: crypto.randomUUID() }, ...old]);
  const removeCompetitor = (id: string) => setCompetitors((old) => old.filter((item) => item.id !== id));
  const addSource = (value: Omit<Source, "id" | "status" | "lastSuccess">) => setSources((old) => [{ ...value, id: crypto.randomUUID(), status: "À tester", lastSuccess: "Non communiqué" }, ...old]);
  const removeSource = (id: string) => setSources((old) => old.filter((item) => item.id !== id));
  const addObservation = (value: Omit<Observation, "id" | "createdAt">) => setObservations((old) => [{ ...value, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...old]);
  const addDecision = (value: Omit<Decision, "id" | "createdAt">) => setDecisions((old) => [{ ...value, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...old]);

  return (
    <StoreContext.Provider value={{ items, competitors, sources, observations, decisions, domains, hydrated, addItem, setReliability, addCompetitor, removeCompetitor, addSource, removeSource, addObservation, addDecision }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore doit être utilisé dans StoreProvider");
  return store;
}
