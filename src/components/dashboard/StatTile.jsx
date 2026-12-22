import CountUp from "@/components/metrics/CountUp";

export default function StatTile({ icon: Icon, label, value, hint, format }) {
  return (
    <div className="surface-card rounded-3xl p-4 text-plum sm:p-5">
      <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-b from-gold-soft/60 to-gold/25 text-plum shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
        <Icon className="size-[1.15rem]" strokeWidth={1.8} />
      </span>
      <p className="mt-4 whitespace-nowrap font-display text-[clamp(1.2rem,5.4vw,1.75rem)] leading-none">
        <CountUp value={value} format={format} />
      </p>
      <p className="mt-2 text-[12px] font-medium leading-tight">{label}</p>
      {hint ? <p className="mt-0.5 text-[11px] leading-snug text-plum/60">{hint}</p> : null}
    </div>
  );
}
