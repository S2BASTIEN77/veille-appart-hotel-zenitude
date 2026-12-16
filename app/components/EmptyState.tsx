import { Search } from "lucide-react";

export default function EmptyState({ title = "Aucune information", detail = "Les informations enregistrées apparaîtront ici." }: { title?: string; detail?: string }) {
  return (
    <div className="grid min-h-64 place-items-center rounded-xl border border-dashed border-[#ccd7d1] bg-[#fafcfb] p-8 text-center">
      <div>
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#edf4ef] text-[#60766b]"><Search size={21} /></div>
        <h3 className="mt-4 font-bold text-[#26372f]">{title}</h3>
        <p className="mt-1 max-w-md text-sm text-[#738078]">{detail}</p>
      </div>
    </div>
  );
}
