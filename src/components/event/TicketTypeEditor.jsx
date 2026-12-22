import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatAmount } from "@/lib/event-utils";

export const newTicketTypeId = () =>
  `tt-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const emptyTicketType = () => ({
  id: newTicketTypeId(),
  name: "",
  price: 5000,
  quantity: 100,
  description: "",
  early_price: 0,
  early_until: "",
});

const inputClass = "border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/30";

export default function TicketTypeEditor({ items, onChange }) {
  const update = (id, patch) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-3">
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-plum/20 px-4 py-6 text-center text-[12px] text-plum/50">
          Aucun ticket pour le moment. Ajoutez votre première catégorie.
        </p>
      ) : null}

      {items.map((item, index) => (
        <div key={item.id} className="rounded-2xl border border-plum/10 bg-ivory/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-plum/45">
              Ticket {index + 1}
            </p>
            <button
              type="button"
              onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}
              className="grid size-7 place-items-center rounded-full text-plum/40 transition hover:bg-destructive/10 hover:text-destructive"
              title="Supprimer"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <Input
              value={item.name}
              onChange={(event) => update(item.id, { name: event.target.value })}
              placeholder="Entrée standard, VIP, Tarif élève…"
              maxLength={80}
              className={inputClass}
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.14em] text-plum/40">Prix (FCFA)</p>
                <Input
                  type="number"
                  min={0}
                  step={500}
                  value={item.price}
                  onChange={(event) => update(item.id, { price: Number(event.target.value) })}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.14em] text-plum/40">Quantité</p>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  value={item.quantity}
                  onChange={(event) => update(item.id, { quantity: Number(event.target.value) })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.14em] text-plum/40">
                  Early-bird (FCFA)
                </p>
                <Input
                  type="number"
                  min={0}
                  step={500}
                  value={item.early_price ?? 0}
                  onChange={(event) => update(item.id, { early_price: Number(event.target.value) })}
                  placeholder="0 = aucun"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.14em] text-plum/40">Jusqu'au</p>
                <Input
                  type="date"
                  value={item.early_until || ""}
                  onChange={(event) => update(item.id, { early_until: event.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <Input
              value={item.description}
              onChange={(event) => update(item.id, { description: event.target.value })}
              placeholder="Précision affichée aux acheteurs (facultatif)"
              maxLength={200}
              className={inputClass}
            />

            <p className="text-[11px] text-plum/45">
              Recette potentielle :{" "}
              <span className="text-plum/70">
                {formatAmount((Number(item.price) || 0) * (Number(item.quantity) || 0))}
              </span>
            </p>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, emptyTicketType()])}
        className="inline-flex items-center gap-2 rounded-full border border-plum/20 px-4 py-2 text-[12px] text-plum transition hover:border-plum/45 hover:bg-plum/5"
      >
        <Plus className="size-3.5" />
        Ajouter un type de ticket
      </button>
    </div>
  );
}