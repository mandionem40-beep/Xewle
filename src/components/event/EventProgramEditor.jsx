import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function EventProgramEditor({ items, onChange }) {
  const update = (index, patch) => {
    onChange(items.map((item, position) => (position === index ? { ...item, ...patch } : item)));
  };

  const add = () => onChange([...items, { time: "", title: "", details: "" }]);

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="rounded-2xl border border-plum/10 bg-ivory/40 p-3"
        >
          <div className="flex gap-2">
            <Input
              value={item.time}
              onChange={(event) => update(index, { time: event.target.value })}
              placeholder="16:00"
              className="w-20 shrink-0 border-plum/15 bg-white text-center text-plum"
            />
            <Input
              value={item.title}
              onChange={(event) => update(index, { title: event.target.value })}
              placeholder="Cérémonie"
              className="border-plum/15 bg-white text-plum placeholder:text-plum/30"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, position) => position !== index))}
              className="grid size-9 shrink-0 place-items-center rounded-lg text-plum/35 transition hover:bg-white hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          <Input
            value={item.details}
            onChange={(event) => update(index, { details: event.target.value })}
            placeholder="Précisions (facultatif)"
            className="mt-2 border-plum/15 bg-white text-[13px] text-plum placeholder:text-plum/30"
          />
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1.5 rounded-full border border-plum/20 px-4 py-2 text-[12px] text-plum/70 transition hover:border-plum/40 hover:text-plum"
      >
        <Plus className="size-3.5" />
        Ajouter une étape
      </button>
    </div>
  );
}