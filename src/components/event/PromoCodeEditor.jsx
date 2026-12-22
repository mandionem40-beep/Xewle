import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const inputClass = "border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30";

const emptyCode = () => ({ code: "", percent: 10, active: true });

export default function PromoCodeEditor({ items, onChange }) {
  const update = (index, patch) =>
    onChange(items.map((item, position) => (position === index ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-3 border-t border-plum/10 pt-4">
      <div>
        <p className="text-[13px] text-plum">Codes promo</p>
        <p className="text-[11px] text-plum/45">
          Une réduction appliquée au prix du ticket, sans frais ajouté à l'acheteur.
        </p>
      </div>

      {items.map((item, index) => (
        <div
          key={index}
          className="flex flex-wrap items-end gap-2 rounded-2xl border border-plum/10 bg-ivory/40 p-3"
        >
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-[10px] uppercase tracking-[0.14em] text-plum/40">Code</p>
            <Input
              value={item.code}
              onChange={(event) => update(index, { code: event.target.value.toUpperCase() })}
              placeholder="FAMILLE10"
              maxLength={30}
              className={inputClass}
            />
          </div>
          <div className="w-24 space-y-1">
            <p className="text-[10px] uppercase tracking-[0.14em] text-plum/40">Réduction %</p>
            <Input
              type="number"
              min={1}
              max={90}
              value={item.percent}
              onChange={(event) => update(index, { percent: Number(event.target.value) })}
              className={inputClass}
            />
          </div>
          <div className="flex items-center gap-2 pb-1.5">
            <Switch
              checked={item.active !== false}
              onCheckedChange={(checked) => update(index, { active: checked })}
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, position) => position !== index))}
              className="grid size-7 place-items-center rounded-full text-plum/40 transition hover:bg-destructive/10 hover:text-destructive"
              title="Supprimer"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, emptyCode()])}
        className="inline-flex items-center gap-2 rounded-full border border-plum/20 px-4 py-2 text-[12px] text-plum transition hover:border-plum/45 hover:bg-plum/5"
      >
        <Plus className="size-3.5" />
        Ajouter un code promo
      </button>
    </div>
  );
}