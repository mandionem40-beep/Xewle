import { useMemo, useState } from "react";
import { INK } from "@/components/admin/charts";
import { formatAmount } from "@/lib/event-utils";
import { MAP_SIZE, REGIONS, regionName } from "@/lib/senegal";

const plain = (value) => new Intl.NumberFormat("fr-FR").format(value);
export const MAP_METRICS = [
  { key: "visits", label: "Visites", one: "visite", many: "visites" },
  { key: "events", label: "Événements", one: "événement", many: "événements" },
  { key: "tickets", label: "Billets", one: "billet", many: "billets" },
  { key: "sales", label: "Ventes", money: true },
  { key: "hosts", label: "Organisateurs", one: "organisateur", many: "organisateurs" },
];
const show = (metric, value) => (metric.money ? formatAmount(value) : `${plain(value)} ${value > 1 ? metric.many : metric.one}`);

export default function SenegalMap({ map, compact = false }) {
  const [name, setName] = useState("visits");
  const [active, setActive] = useState("");
  const metric = MAP_METRICS.find((item) => item.key === name);
  const values = useMemo(() => Object.fromEntries(map.regions.map((row) => [row.code, row])), [map]);
  const ranked = REGIONS.map((region) => ({ ...region, value: values[region.code]?.[name] ?? 0 })).sort((a, z) => z.value - a.value);
  const max = ranked[0].value;
  const total = ranked.reduce((sum, region) => sum + region.value, 0);
  const fill = (value) => (value ? `color-mix(in srgb, ${INK.main} ${18 + Math.sqrt(value / max) * 82}%, white)` : "hsl(39 40% 92%)");
  const focus = values[active];

  return (
    <div>
      <div role="group" aria-label="Mesure affichée" className="scrollbar-none -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1">
        {MAP_METRICS.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={item.key === name}
            onClick={() => setName(item.key)}
            className={`h-10 shrink-0 rounded-full px-4 text-[13px] transition ${
              item.key === name ? "bg-plum font-medium text-ivory" : "bg-plum/[0.06] text-plum hover:bg-plum/10"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={compact ? "" : "grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]"}>
        <div>
          <svg viewBox={`-10 -10 ${MAP_SIZE.width + 20} ${MAP_SIZE.height + 20}`} className="w-full" role="img" aria-label={`Carte du Sénégal : ${metric.label.toLowerCase()} par région`}>
            {REGIONS.map((region, index) => (
              <path
                key={region.code}
                d={region.path}
                fill={fill(values[region.code]?.[name] ?? 0)}
                stroke={active === region.code ? "#4A1530" : "#fff"}
                strokeWidth={active === region.code ? 5 : 3}
                strokeLinejoin="round"
                onPointerEnter={() => setActive(region.code)}
                onPointerLeave={() => setActive("")}
                onClick={() => setActive(region.code)}
                className="rise cursor-pointer transition-[fill] duration-500"
                style={{ "--i": index * 0.6 }}
              />
            ))}
            {ranked
              .filter((region) => region.value)
              .slice(0, 5)
              .map((region) => {
                const size = 9 + Math.sqrt(region.value / max) * 9;
                return (
                  <g key={region.code} className="pointer-events-none">
                    <circle cx={region.center.x} cy={region.center.y} r={size} fill="#D4AF61" className="pulse-ring" />
                    <circle cx={region.center.x} cy={region.center.y} r={size} fill="#D4AF61" stroke="#fff" strokeWidth="3" />
                  </g>
                );
              })}
            {REGIONS.map((region) => (
              <text
                key={region.code}
                x={region.code === "DK" ? 6 : region.center.x}
                y={region.code === "DK" ? region.center.y - 34 : region.center.y + 42}
                textAnchor={region.code === "DK" ? "start" : "middle"}
                className="pointer-events-none"
                fontSize="24"
                fontWeight={active === region.code ? 700 : 500}
                fill="#4A1530"
                stroke="#fff"
                strokeWidth="6"
                paintOrder="stroke"
              >
                {region.name}
              </text>
            ))}
          </svg>
          <p className="mt-3 min-h-10 rounded-2xl bg-plum/[0.05] px-4 py-2.5 text-center text-[13px]" aria-live="polite">
            {active ? (
              <>
                <strong>{regionName(active)}</strong> : {show(metric, focus?.[name] ?? 0)}
                {total && focus?.[name] ? ` (${Math.round((focus[name] / total) * 100)} %)` : ""}
              </>
            ) : total ? (
              "Touchez une région pour voir son détail."
            ) : (
              "Pas encore de données : la carte se colore dès les premières."
            )}
          </p>
        </div>

        <ol className={`space-y-1 ${compact ? "mt-4" : ""}`}>
          {ranked.slice(0, compact ? 4 : 14).map((region, index) => (
            <li key={region.code}>
              <button
                type="button"
                onPointerEnter={() => setActive(region.code)}
                onPointerLeave={() => setActive("")}
                onClick={() => setActive(region.code)}
                className={`grid w-full grid-cols-[1.5rem_6.5rem_1fr_auto] items-center gap-2 rounded-xl px-2 py-1.5 text-left text-[13px] transition ${active === region.code ? "bg-plum/[0.07]" : ""}`}
              >
                <span className="text-plum/65">{index + 1}</span>
                <span className="truncate">{region.name}</span>
                <span className="h-2 overflow-hidden rounded-full bg-plum/[0.07]">
                  <span className="block h-full rounded-full" style={{ width: `${max ? (region.value / max) * 100 : 0}%`, background: INK.main }} />
                </span>
                <strong className="tabular-nums">{metric.money ? formatAmount(region.value) : plain(region.value)}</strong>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
