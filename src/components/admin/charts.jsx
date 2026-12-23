import { useId, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import CountUp from "@/components/metrics/CountUp";

// Couleurs contrôlées pour les daltoniens : prune (une seule mesure), bleu (entrées), orange (sorties).
export const INK = { main: "#8E2F5F", in: "#2F6FB5", out: "#D9661F" };
const plain = (value) => new Intl.NumberFormat("fr-FR").format(Math.round(value));
const short = (value) =>
  value >= 1e6 ? `${plain(value / 1e5) / 10} M`.replace(".", ",") : value >= 1e4 ? `${plain(value / 1e3)} k` : plain(value);
const dayText = (day, options) => new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC", ...options });

export function Card({ title, hint, action, children, className = "", index = 0 }) {
  return (
    <section className={`surface-card rise min-w-0 rounded-3xl p-5 text-plum ${className}`} style={{ "--i": index }}>
      {title ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl leading-tight">{title}</h2>
            {hint ? <p className="mt-1 text-[12px] leading-snug text-plum/65">{hint}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export const Empty = ({ children }) => (
  <p className="rounded-2xl bg-plum/[0.04] px-4 py-6 text-center text-[13px] leading-relaxed text-plum/65">{children}</p>
);

// Évolution face à la période précédente. Sans point de comparaison, on n'invente pas de pourcentage.
export function Delta({ value, before, neutral = false }) {
  if (!before) return <span className="text-[12px] text-plum/65">{value ? "Nouveau" : "—"}</span>;
  const change = Math.round(((value - before) / before) * 100);
  const Icon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus;
  const tone = neutral ? "bg-plum/5 text-plum/80" : change > 0 ? "bg-emerald-50 text-emerald-800" : change < 0 ? "bg-rose-50 text-rose-800" : "bg-plum/5 text-plum/70";
  return (
    <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-medium ${tone}`}>
      <Icon className="size-3.5" />
      {Math.abs(change)} %<span className="sr-only"> par rapport à la période précédente</span>
    </span>
  );
}

function smooth(points) {
  return points
    .map(({ x, y }, index) => {
      if (!index) return `M${x} ${y}`;
      const middle = (points[index - 1].x + x) / 2;
      return `C${middle} ${points[index - 1].y} ${middle} ${y} ${x} ${y}`;
    })
    .join("");
}

export function Spark({ values, color = INK.main }) {
  const max = Math.max(1, ...values);
  const points = values.map((value, index) => ({ x: (index / Math.max(1, values.length - 1)) * 100, y: 28 - (value / max) * 24 }));
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="draw-line h-8 w-full" aria-hidden="true">
      <path d={`${smooth(points)}L100 30L0 30Z`} fill={color} opacity="0.1" className="fade-late" />
      <path d={smooth(points)} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Metric({ icon: Icon, label, value, before, values, format, hint, neutral, index = 0 }) {
  return (
    <div className="surface-card rise min-w-0 overflow-hidden rounded-3xl text-plum" style={{ "--i": index }}>
      <div className="p-4 pb-1 sm:p-5 sm:pb-1">
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-gold/25">
            <Icon className="size-[1.1rem]" strokeWidth={1.8} />
          </span>
          {before === undefined ? null : <Delta value={value} before={before} neutral={neutral} />}
        </div>
        <p className="mt-3 whitespace-nowrap font-display text-[clamp(1.25rem,5.4vw,1.8rem)] leading-none">
          <CountUp value={value} format={format} />
        </p>
        <p className="mt-1.5 text-[13px] leading-tight">{label}</p>
        {hint ? <p className="mt-0.5 text-[12px] text-plum/65">{hint}</p> : null}
      </div>
      {values ? <Spark values={values} /> : <div className="h-4" />}
    </div>
  );
}

// Les longues périodes sont regroupées par semaine, sinon la courbe devient illisible.
function group(series, keys) {
  if (series.length <= 92) return series.map((row) => ({ ...row, end: row.day }));
  const rows = [];
  for (let end = series.length; end > 0; end -= 7) {
    const week = series.slice(Math.max(0, end - 7), end);
    rows.unshift({
      day: week[0].day,
      end: week.at(-1).day,
      ...Object.fromEntries(keys.map((key) => [key, week.reduce((sum, row) => sum + Number(row[key]), 0)])),
    });
  }
  return rows;
}

const niceMax = (value) => {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 1.5, 2, 3, 4, 5, 8, 10].map((step) => step * power).find((step) => step >= value);
};

export function Trend({ series, lines, format = plain, height = "h-56 sm:h-64" }) {
  const gradient = useId();
  const [active, setActive] = useState(null);
  const rows = group(series, lines.map((line) => line.key));
  const top = niceMax(Math.max(0, ...rows.flatMap((row) => lines.map((line) => Number(row[line.key]) || 0))));
  const x = (index) => (rows.length < 2 ? 50 : (index / (rows.length - 1)) * 100);
  const y = (value) => 100 - (value / top) * 94;
  const shapes = lines.map((line) => ({ ...line, points: rows.map((row, index) => ({ x: x(index), y: y(Number(row[line.key]) || 0) })) }));
  const shown = active === null ? null : rows[active];
  const ticks = [0, 0.5, 1].map((part) => part * top);
  const labels = [0, 1, 2, 3].map((part) => Math.round((part / 3) * (rows.length - 1)));

  const move = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    setActive(Math.min(rows.length - 1, Math.max(0, Math.round(ratio * (rows.length - 1)))));
  };
  const step = (event) => {
    const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    setActive((index) => Math.min(rows.length - 1, Math.max(0, (index ?? rows.length - 1) + delta)));
  };

  return (
    <figure>
      {lines.length > 1 ? (
        <figcaption className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          {lines.map((line) => (
            <span key={line.key} className="inline-flex items-center gap-2">
              <span className="h-[3px] w-5 rounded-full" style={{ background: line.color }} />
              {line.label}
            </span>
          ))}
        </figcaption>
      ) : null}
      <div className="flex gap-2">
        <div className={`relative w-9 shrink-0 text-right text-[11px] tabular-nums text-plum/65 ${height}`} aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(tick)}%` }}>
              {short(tick)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            role="slider"
            tabIndex={0}
            aria-label={`Courbe : ${lines.map((line) => line.label).join(", ")}. Flèches pour parcourir les jours.`}
            aria-valuemin={0}
            aria-valuemax={rows.length - 1}
            aria-valuenow={active ?? rows.length - 1}
            aria-valuetext={shown ? `${dayText(shown.day, { day: "numeric", month: "long" })} : ${lines.map((line) => `${line.label} ${format(shown[line.key])}`).join(", ")}` : undefined}
            onPointerMove={move}
            onPointerDown={move}
            onPointerLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            onKeyDown={step}
            className={`relative touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-gold ${height}`}
          >
            <svg key={rows.length} viewBox="0 0 100 100" preserveAspectRatio="none" className="draw-line absolute inset-0 size-full overflow-visible" aria-hidden="true">
              {ticks.map((tick) => (
                <path key={tick} d={`M0 ${y(tick)}H100`} vectorEffect="non-scaling-stroke" className="stroke-plum/10" />
              ))}
              {shapes.map((shape, index) => (
                <g key={shape.key}>
                  <linearGradient id={`${gradient}${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={shape.color} stopOpacity={lines.length > 1 ? 0.16 : 0.28} />
                    <stop offset="1" stopColor={shape.color} stopOpacity="0" />
                  </linearGradient>
                  <path d={`${smooth(shape.points)}L${shape.points.at(-1).x} 100L${shape.points[0].x} 100Z`} fill={`url(#${gradient}${index})`} />
                  <path d={smooth(shape.points)} fill="none" stroke={shape.color} strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </g>
              ))}
            </svg>
            {shown ? (
              <>
                <span className="absolute inset-y-0 w-px bg-plum/35" style={{ left: `${x(active)}%` }} />
                {shapes.map((shape) => (
                  <span
                    key={shape.key}
                    className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                    style={{ left: `${x(active)}%`, top: `${shape.points[active].y}%`, background: shape.color }}
                  />
                ))}
                <div
                  className="pointer-events-none absolute top-1 z-10 w-max max-w-[13rem] rounded-2xl bg-plum-deep px-3.5 py-2.5 text-[12px] text-ivory shadow-xl"
                  style={x(active) > 50 ? { right: `calc(${100 - x(active)}% + 12px)` } : { left: `calc(${x(active)}% + 12px)` }}
                >
                  <p className="text-ivory/75">
                    {shown.end === shown.day
                      ? dayText(shown.day, { weekday: "short", day: "numeric", month: "long" })
                      : `Semaine du ${dayText(shown.day, { day: "numeric", month: "short" })}`}
                  </p>
                  {lines.map((line) => (
                    <p key={line.key} className="mt-1 flex items-center gap-2 text-[13px]">
                      <span className="size-2 rounded-full ring-1 ring-ivory/60" style={{ background: line.color }} />
                      {line.label} <strong className="ml-auto pl-3 tabular-nums">{format(shown[line.key])}</strong>
                    </p>
                  ))}
                </div>
              </>
            ) : null}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-plum/65" aria-hidden="true">
            {[...new Set(labels)].map((index) => (
              <span key={index}>{dayText(rows[index].day, { day: "numeric", month: "short" })}</span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

// Part de chacun : anneau et liste chiffrée, pour ne jamais dépendre de la couleur seule.
export function Donut({ items, center, format = plain }) {
  const [active, setActive] = useState("");
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="21" cy="21" r="16" fill="none" strokeWidth="5" className="stroke-plum/10" />
          {items.map((item) => {
            const share = total ? item.value / total : 0;
            const start = offset;
            offset += share;
            return share ? (
              <circle
                key={item.label}
                cx="21"
                cy="21"
                r="16"
                pathLength="1"
                fill="none"
                stroke={item.color}
                strokeWidth={active === item.label ? 6.5 : 5}
                strokeDasharray={`${Math.max(0.004, share - (share < 1 ? 0.012 : 0))} 1`}
                strokeDashoffset={-start}
                onPointerEnter={() => setActive(item.label)}
                onPointerLeave={() => setActive("")}
                className="fade-late transition-[stroke-width]"
              />
            ) : null;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display text-3xl leading-none">
              <CountUp value={total} format={total > 99999 ? short : plain} />
            </p>
            <p className="mt-1 text-[12px] text-plum/65">{center}</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-1.5">
        {items.map((item) => (
          <li
            key={item.label}
            onPointerEnter={() => setActive(item.label)}
            onPointerLeave={() => setActive("")}
            className={`flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[14px] transition ${active === item.label ? "bg-plum/5" : ""}`}
          >
            <span className="size-3 shrink-0 rounded-full" style={{ background: item.color }} />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            <strong className="tabular-nums">{format(item.value)}</strong>
            <span className="w-11 text-right text-[12px] tabular-nums text-plum/65">{total ? Math.round((item.value / total) * 100) : 0} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Bars({ items, format = plain, color = INK.main, empty = "Rien à afficher pour cette période." }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  if (!items.some((item) => item.value > 0)) return <Empty>{empty}</Empty>;
  return (
    <ol className="space-y-3">
      {items.map((item, index) => (
        <li key={item.id ?? item.label}>
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="min-w-0 truncate">{item.label}</span>
            <strong className="shrink-0 tabular-nums">{format(item.value)}</strong>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-plum/[0.07]">
            <div
              className="grow-x h-full rounded-full"
              style={{ width: `${(item.value / max) * 100}%`, background: color, animationDelay: `${index * 70}ms` }}
            />
          </div>
          {item.hint ? <p className="mt-1 truncate text-[12px] text-plum/65">{item.hint}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function Funnel({ steps }) {
  const first = Math.max(1, steps[0].value, ...steps.map((step) => step.value));
  return (
    <ol className="space-y-2">
      {steps.map((step, index) => {
        const before = steps[index - 1]?.value;
        return (
          <li key={step.label}>
            <div className="flex items-baseline justify-between text-[14px]">
              <span>{step.label}</span>
              <span className="text-[12px] text-plum/65">{before ? `${Math.round((step.value / before) * 100)} % de l'étape d'avant` : ""}</span>
            </div>
            <div className="mt-1 flex items-center gap-3">
              <div className="h-9 flex-1 overflow-hidden rounded-xl bg-plum/[0.06]">
                <div
                  className="grow-x h-full rounded-xl"
                  style={{ width: `${(step.value / first) * 100}%`, background: INK.main, opacity: 1 - index * 0.16, animationDelay: `${index * 90}ms` }}
                />
              </div>
              <strong className="w-14 text-right font-display text-xl tabular-nums">{plain(step.value)}</strong>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
// Jours × tranches de 2 heures : une seule teinte, du clair au foncé.
export function HeatGrid({ cells }) {
  const [active, setActive] = useState(null);
  const grid = DAYS.map(() => Array(12).fill(0));
  for (const { dow, hour, n } of cells) grid[dow - 1][Math.floor(hour / 2)] += n;
  const max = Math.max(...grid.flat());
  if (!max) return <Empty>Les heures d'affluence apparaîtront avec les premières visites.</Empty>;
  let best = [0, 0];
  grid.forEach((row, day) => row.forEach((n, slot) => n > grid[best[0]][best[1]] && (best = [day, slot])));
  const [day, slot] = active ?? best;
  return (
    <div>
      <p className="mb-3 text-[13px]" aria-live="polite">
        <strong>
          {DAYS[day]}, {slot * 2} h à {slot * 2 + 2} h
        </strong>{" "}
        : {plain(grid[day][slot])} visite{grid[day][slot] > 1 ? "s" : ""}
        {active ? "" : " (le moment le plus fort)"}
      </p>
      <div className="grid grid-cols-[2rem_repeat(12,1fr)] gap-[3px]">
        {grid.map((row, rowIndex) => [
          <span key={DAYS[rowIndex]} className="self-center text-[11px] text-plum/65">
            {DAYS[rowIndex]}
          </span>,
          ...row.map((n, index) => (
            <button
              key={`${rowIndex}-${index}`}
              type="button"
              tabIndex={-1}
              aria-label={`${DAYS[rowIndex]} ${index * 2} h : ${n}`}
              onPointerEnter={() => setActive([rowIndex, index])}
              onPointerLeave={() => setActive(null)}
              onClick={() => setActive([rowIndex, index])}
              className="fade-late h-6 rounded-md sm:h-7"
              style={{ background: n ? `color-mix(in srgb, ${INK.main} ${15 + (n / max) * 85}%, white)` : "hsl(var(--plum) / 0.05)" }}
            />
          )),
        ])}
        <span />
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} className="text-center text-[10px] text-plum/65">
            {index % 2 ? "" : `${index * 2}h`}
          </span>
        ))}
      </div>
    </div>
  );
}
