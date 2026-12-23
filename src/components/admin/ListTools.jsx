import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, LoaderCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

export function SearchBox({ value, onChange, placeholder }) {
  const [text, setText] = useState(value);
  useEffect(() => {
    if (text === value) return undefined;
    const timer = setTimeout(() => onChange(text), 350);
    return () => clearTimeout(timer);
  }, [text, value, onChange]);
  return (
    <div className="relative min-w-0 flex-1 basis-full sm:basis-64">
      <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-plum/60" />
      <Input
        type="search"
        aria-label={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-full border-plum/15 bg-white pl-11 text-[14px] text-plum placeholder:text-plum/55"
      />
    </div>
  );
}

export function Chips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={`h-10 shrink-0 rounded-full px-4 text-[13px] transition ${option.id === value ? "bg-plum font-medium text-ivory" : "bg-white text-plum hover:bg-plum/5"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SortBox({ options, value, onChange }) {
  return (
    <select
      aria-label="Trier"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-12 min-w-0 flex-1 rounded-full border border-plum/15 bg-white px-4 sm:flex-none text-[14px] text-plum outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function ExportButton({ run }) {
  const [busy, setBusy] = useState(false);
  const start = async () => {
    setBusy(true);
    try {
      await run();
    } catch {
      toast.error("L'export a échoué. Réessayez.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" onClick={start} disabled={busy} className="btn-glass inline-flex h-12 shrink-0 items-center gap-2 rounded-full border border-plum/15 px-5 text-[14px] text-plum disabled:opacity-60">
      {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />} Excel
    </button>
  );
}

export function Pager({ total, offset, size, onChange }) {
  if (total <= size) return null;
  const button = "btn-glass grid size-11 place-items-center rounded-full border border-plum/15 text-plum disabled:opacity-40";
  return (
    <div className="flex items-center justify-center gap-4 text-[13px] text-plum">
      <button type="button" aria-label="Page précédente" disabled={!offset} onClick={() => onChange(Math.max(0, offset - size))} className={button}>
        <ChevronLeft className="size-5" />
      </button>
      {offset + 1} à {Math.min(total, offset + size)} sur {total}
      <button type="button" aria-label="Page suivante" disabled={offset + size >= total} onClick={() => onChange(offset + size)} className={button}>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}

// Charge toutes les pages d'une liste pour l'export.
export async function loadAll(load, size) {
  const rows = [];
  for (let offset = 0; offset < 5000; offset += size) {
    const page = await load(offset);
    rows.push(...page.items);
    if (rows.length >= page.total || !page.items.length) break;
  }
  return rows;
}
