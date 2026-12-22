import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass =
  "h-11 rounded-xl border-plum/15 bg-white/80 text-[13px] text-plum placeholder:text-plum/35 focus-visible:ring-gold";

export default function SponsorEditor({ sponsors, onChange }) {
  const list = Array.isArray(sponsors) ? sponsors : [];

  const update = (index, patch) =>
    onChange(list.map((item, position) => (position === index ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-3">
      {list.map((sponsor, index) => (
        <div key={index} className="grid gap-2 sm:grid-cols-[1.2fr_1fr_auto]">
          <Input
            value={sponsor.name || ""}
            onChange={(event) => update(index, { name: event.target.value })}
            placeholder="Nom du partenaire"
            maxLength={80}
            className={inputClass}
          />
          <Input
            value={sponsor.url || ""}
            onChange={(event) => update(index, { url: event.target.value })}
            placeholder="Lien (optionnel)"
            maxLength={400}
            className={inputClass}
          />
          <Button
            type="button"
            variant="ghost"
            onClick={() => onChange(list.filter((_, position) => position !== index))}
            className="h-11 rounded-xl text-plum/45 hover:text-destructive"
            aria-label="Retirer ce partenaire"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={() => onChange([...list, { name: "", url: "" }])}
        className="h-10 rounded-full border-plum/20 text-[12px] text-plum hover:bg-plum/5"
      >
        <Plus className="mr-1.5 size-3.5" />
        Ajouter un partenaire
      </Button>
    </div>
  );
}