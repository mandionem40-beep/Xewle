const Corner = ({ className }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true" className={`absolute size-14 ${className}`} fill="none" stroke="currentColor">
    <path d="M3 58V18C3 9.7 9.7 3 18 3h40" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M10 46V22c0-6.6 5.4-12 12-12h24" strokeWidth="1" strokeLinecap="round" />
    <path d="M10 10c9 0 14 4 15 12-8-1-14-5-15-12Z" fill="currentColor" stroke="none" />
    <path d="M25 22c5 1 8 4 9 9-5-1-8-4-9-9ZM30 10c4-3 8-3 12 0-4 3-8 3-12 0ZM10 30c-3 4-3 8 0 12 3-4 3-8 0-12Z" fill="currentColor" stroke="none" />
  </svg>
);

// Cadre doré de photo de mariage, posé par-dessus l'image.
export default function GoldFrame({ className = "" }) {
  return (
    <div className={`pointer-events-none absolute inset-2.5 text-gold-soft drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${className}`}>
      <div className="absolute inset-[5px] rounded-[1.1rem] border border-gold-soft/70" />
      <Corner className="left-0 top-0" />
      <Corner className="right-0 top-0 -scale-x-100" />
      <Corner className="bottom-0 left-0 -scale-y-100" />
      <Corner className="bottom-0 right-0 -scale-100" />
    </div>
  );
}
