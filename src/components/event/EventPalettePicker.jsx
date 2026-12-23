import { useState } from "react";
import { Check, LoaderCircle as Loader2, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { suggestPalette } from "@/lib/palette";

const FIELDS = [
  { key: "primary", label: "Prune", fallback: "#5B1A3A" },
  { key: "accent", label: "Or", fallback: "#D4AF61" },
  { key: "surface", label: "Ivoire", fallback: "#F7F1E6" },
];

export default function EventPalettePicker({ palette, onChange, eventType, coverImage }) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  const suggest = async () => {
    setLoading(true);
    setSuggestion(null);
    try {
      const { palette: colors, fromPhoto } = await suggestPalette({ eventType, coverImage });
      setSuggestion({ colors, fromPhoto });
    } catch {
      setSuggestion(null);
    } finally {
      setLoading(false);
    }
  };

  const current = palette || null;
  const colors = FIELDS.map((field) => current?.[field.key] || "");

  return (
    <div className="rounded-2xl border border-plum/12 bg-ivory/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-plum">Couleurs de votre page</p>
          <p className="mt-0.5 text-[11px] text-plum/45">
            {current
              ? current.label || "Palette personnalisée"
              : "Couleurs du thème sélectionné"}
          </p>
        </div>
        <div className="flex gap-1.5">
          {(current ? colors : ["#5B1A3A", "#D4AF61", "#F7F1E6"]).map((color, index) => (
            <span
              key={`${color}-${index}`}
              className="size-6 rounded-full border border-black/10"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={suggest}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-plum px-3.5 text-[12px] font-medium text-ivory btn-plum disabled:opacity-60"
        >
          {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}
          {loading ? "Analyse…" : "Proposer des couleurs"}
        </button>
        {current ? (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setSuggestion(null);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-plum/20 px-3.5 text-[12px] text-plum/70 transition hover:border-plum/45 hover:text-plum"
          >
            <RotateCcw className="size-3.5" />
            Revenir au thème
          </button>
        ) : null}
      </div>

      {suggestion ? (
        <div className="mt-3 overflow-hidden rounded-xl border border-gold/40">
          <div
            className="flex items-center gap-2 px-3 py-2.5"
            style={{
              backgroundImage: `linear-gradient(120deg, ${suggestion.colors.primary}, ${suggestion.colors.surface})`,
            }}
          >
            {[suggestion.colors.primary, suggestion.colors.accent, suggestion.colors.surface].map((color) => (
              <span
                key={color}
                className="size-5 rounded-full border border-white/40"
                style={{ backgroundColor: color }}
              />
            ))}
            <span className="ml-auto text-[11px] font-medium text-white/90">
              {suggestion.colors.label}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 bg-white px-3 py-2">
            <p className="text-[11px] text-plum/50">
              {suggestion.fromPhoto ? "Accordée à votre photo de couverture." : "Accordée à votre type d'événement."}
            </p>
            <button
              type="button"
              onClick={() => {
                onChange(suggestion.colors);
                setSuggestion(null);
              }}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-gold px-3 text-[11px] font-medium text-plum-deep btn-gold"
            >
              <Check className="size-3" />
              Accepter
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-3 grid grid-cols-3 gap-2">
        {FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="text-[10px] uppercase tracking-[0.14em] text-plum/45">
              {field.label}
            </span>
            <input
              type="color"
              value={current?.[field.key] || field.fallback}
              onChange={(event) =>
                onChange({
                  ...(current || {
                    primary: FIELDS[0].fallback,
                    accent: FIELDS[1].fallback,
                    surface: FIELDS[2].fallback,
                  }),
                  [field.key]: event.target.value,
                  label: "Palette personnalisée",
                })
              }
              className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-plum/15 bg-white p-1"
            />
          </label>
        ))}
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-[10px] text-plum/35">
        <Sparkles className="size-3 text-gold" />
        Base prune &amp; or Xéwlé conservée dans tous les cas.
      </p>
    </div>
  );
}