import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { needIdeas } from "@/lib/support";

const newNeed = (label = "") => ({ id: crypto.randomUUID().slice(0, 8), label, quantity: 10, unit: "" });

export default function NeedsEditor({ items, eventType, onChange }) {
  const update = (id, patch) => onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  const add = (label) => items.length < 20 && onChange([...items, newNeed(label)]);
  const ideas = needIdeas(eventType).filter((idea) => !items.some((item) => item.label === idea));

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-2xl border border-plum/10 bg-ivory/40 p-3">
          <div className="flex gap-2">
            <Input
              value={item.label}
              onChange={(event) => update(item.id, { label: event.target.value })}
              placeholder="Dattes"
              aria-label="Besoin"
              maxLength={60}
              className="border-plum/15 bg-white text-plum placeholder:text-plum/30"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((other) => other.id !== item.id))}
              aria-label={`Retirer ${item.label || "ce besoin"}`}
              className="grid size-10 shrink-0 place-items-center rounded-lg text-plum/50 transition hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={item.quantity}
              onChange={(event) => update(item.id, { quantity: event.target.value })}
              aria-label="Quantité"
              className="border-plum/15 bg-white text-plum"
            />
            <Input
              value={item.unit}
              onChange={(event) => update(item.id, { unit: event.target.value })}
              placeholder="kg, packs, cartons…"
              aria-label="Unité"
              maxLength={30}
              className="border-plum/15 bg-white text-plum placeholder:text-plum/30"
            />
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {ideas.map((idea) => (
          <button
            key={idea}
            type="button"
            onClick={() => add(idea)}
            className="btn-glass inline-flex h-10 items-center gap-1.5 rounded-full border border-plum/15 px-3.5 text-[13px] text-plum"
          >
            <Plus className="size-3.5 text-gold" /> {idea}
          </button>
        ))}
        <button
          type="button"
          onClick={() => add("")}
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] text-plum/75 underline decoration-gold underline-offset-4"
        >
          Autre besoin
        </button>
      </div>
    </div>
  );
}
