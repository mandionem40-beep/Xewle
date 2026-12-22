import CountUp from "@/components/metrics/CountUp";
import Ring from "@/components/metrics/Ring";

const PARTS = [
  { key: "present", label: "Présents", color: "bg-plum" },
  { key: "pending", label: "Peut-être", color: "bg-gold" },
  { key: "absent", label: "Absents", color: "bg-plum/25" },
];

export default function PresenceHero({ totals }) {
  const answers = totals.present + totals.pending + totals.absent;

  return (
    <section className="surface-card flex flex-col justify-between rounded-3xl p-5 text-plum sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium">Personnes attendues</p>
          <p className="mt-2 font-display text-6xl leading-none">
            <CountUp value={totals.guests} />
          </p>
          <p className="mt-3 text-[12px] text-plum/65">Présents et accompagnants</p>
        </div>
        <Ring percent={answers ? (totals.present / answers) * 100 : 0} label="de présence" />
      </div>

      <div className="mt-6">
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-plum/5">
          {PARTS.filter((part) => totals[part.key]).map((part) => (
            <span
              key={part.key}
              className={`origin-left animate-[meter-grow_0.9s_cubic-bezier(0.22,1,0.36,1)] rounded-[3px] ${part.color}`}
              style={{ flexGrow: totals[part.key] }}
            />
          ))}
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {PARTS.map((part) => (
            <div key={part.key}>
              <dt className="flex items-center gap-1.5 text-[12px] text-plum/65">
                <span className={`size-2 shrink-0 rounded-full ${part.color}`} />
                {part.label}
              </dt>
              <dd className="mt-1 font-display text-2xl leading-none">
                <CountUp value={totals[part.key]} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
