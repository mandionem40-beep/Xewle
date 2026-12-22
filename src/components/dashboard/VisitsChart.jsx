import { useState } from "react";
import CountUp from "@/components/metrics/CountUp";

const dayLabel = (day) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", timeZone: "UTC" });

// Courbe en SVG natif : plus légère qu'une bibliothèque de graphiques sur connexion mobile.
export default function VisitsChart({ data }) {
  const [active, setActive] = useState(data.length - 1);
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...data.map((item) => item.count));
  const points = data.map((item, index) => ({
    x: ((index + 0.5) / data.length) * 100,
    y: 92 - (item.count / max) * 80,
  }));
  const line = points
    .map((point, index) => {
      if (!index) return `M${point.x} ${point.y}`;
      const middle = (points[index - 1].x + point.x) / 2;
      return `C${middle} ${points[index - 1].y} ${middle} ${point.y} ${point.x} ${point.y}`;
    })
    .join("");
  const selected = data[active];

  return (
    <section className="surface-card rounded-3xl p-5 text-plum">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-body text-[13px] font-medium">Consultations sur 7 jours</h2>
          <p className="mt-2 font-display text-4xl leading-none">
            <CountUp value={total} />
          </p>
        </div>
        <p className="rounded-full bg-plum/5 px-3 py-1.5 text-[12px]" aria-live="polite">
          {dayLabel(selected.day)} : <strong className="font-semibold">{selected.count}</strong>
        </p>
      </div>

      <div className="relative mt-5 h-36">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          <defs>
            <linearGradient id="visitsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="hsl(var(--gold))" stopOpacity="0.5" />
              <stop offset="1" stopColor="hsl(var(--gold))" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line}L${points.at(-1).x} 92L${points[0].x} 92Z`} fill="url(#visitsFill)" />
          <path d="M0 92H100" vectorEffect="non-scaling-stroke" className="stroke-plum/15" />
          <path d={line} fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke" className="stroke-plum" />
        </svg>
        <span
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-plum shadow transition-all duration-300"
          style={{ left: `${points[active].x}%`, top: `${points[active].y}%` }}
        />
        <div className="absolute inset-0 flex">
          {data.map((item, index) => (
            <button
              key={item.day}
              type="button"
              onClick={() => setActive(index)}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              aria-label={`${dayLabel(item.day)} : ${item.count} consultations`}
              className={`flex-1 rounded-xl transition ${index === active ? "bg-plum/5" : ""}`}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 flex text-center text-[11px] text-plum/60" aria-hidden="true">
        {data.map((item) => (
          <span key={item.day} className="flex-1">
            {item.day.slice(8, 10)}/{item.day.slice(5, 7)}
          </span>
        ))}
      </div>
    </section>
  );
}
