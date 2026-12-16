"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive, BarChart3, Building2, Download, FileText, FolderSearch,
  LayoutDashboard, Radio, Settings2, ShieldCheck, Smartphone, Users,
} from "lucide-react";
import { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/commerciale", label: "Veille commerciale", icon: BarChart3 },
  { href: "/concurrentielle", label: "Veille concurrentielle", icon: Building2 },
  { href: "/technologique", label: "Veille technologique", icon: Settings2 },
  { href: "/reglementaire", label: "Veille réglementaire", icon: ShieldCheck },
  { href: "/terrain", label: "Saisie terrain", icon: Smartphone },
  { href: "/concurrents", label: "Concurrents", icon: Users },
  { href: "/sources", label: "Sources", icon: Radio },
  { href: "/archives", label: "Archives", icon: Archive },
  { href: "/decisions", label: "Décisions", icon: FileText },
  { href: "/export", label: "Export", icon: Download },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f4f6f4] text-[#1b2b24]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[#dfe7e2] bg-[#17352a] text-white lg:flex">
        <div className="flex h-[82px] items-center gap-3 border-b border-white/10 px-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#d9bf86] text-lg font-bold text-[#17352a]">Z</div>
          <div>
            <p className="text-sm font-bold tracking-wide">ZENITUDE</p>
            <p className="mt-0.5 text-[11px] text-[#bfd0c7]">Veille stratégique</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-[10px] text-[13px] transition ${active ? "bg-[#f4f0e7] font-semibold text-[#17352a]" : "text-[#dfe8e3] hover:bg-white/10"}`}
              >
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 px-5 py-4 text-[11px] text-[#bfd0c7]">
          <div className="flex items-center gap-2"><FolderSearch size={14} /> Narbonne-Centre</div>
        </div>
      </aside>

      <header className="fixed left-0 right-0 top-0 z-20 flex h-[82px] items-center justify-between border-b border-[#dfe7e2] bg-white px-5 lg:left-[248px] lg:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#718078]">Zenitude Hôtel-Résidences</p>
          <p className="mt-1 text-[17px] font-bold">Narbonne-Centre</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full bg-[#edf4ef] px-3 py-1.5 text-xs font-semibold text-[#426150] sm:block">Base locale</span>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-[#d9bf86] text-sm font-bold text-[#17352a]">RH</div>
        </div>
      </header>

      <main className="pt-[82px] lg:ml-[248px]">
        <div className="mx-auto max-w-[1500px] p-5 sm:p-7 lg:p-8">{children}</div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 flex overflow-x-auto border-t border-[#dfe7e2] bg-white lg:hidden">
        {navigation.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`flex min-w-[82px] flex-col items-center gap-1 px-2 py-3 text-[9px] ${pathname === href ? "text-[#17352a]" : "text-[#7a8680]"}`}>
            <Icon size={18} />
            {label.replace("Veille ", "")}
          </Link>
        ))}
      </nav>
    </div>
  );
}
