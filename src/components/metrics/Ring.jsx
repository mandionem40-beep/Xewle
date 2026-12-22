const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;

// Jauge circulaire pour un seul pourcentage.
export default function Ring({ percent, label, className = "size-28" }) {
  const value = Math.min(100, Math.max(0, Math.round(percent) || 0));

  return (
    <div className={`relative grid shrink-0 place-items-center ${className}`} role="img" aria-label={`${value} % ${label}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="8" className="stroke-current opacity-10" />
        {value ? (
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * LENGTH} ${LENGTH}`}
            className="stroke-gold transition-[stroke-dasharray] duration-1000"
          />
        ) : null}
      </svg>
      <span className="text-center">
        <span className="block font-display text-2xl leading-none">{value} %</span>
        <span className="mt-1 block text-[10px] opacity-70">{label}</span>
      </span>
    </div>
  );
}
