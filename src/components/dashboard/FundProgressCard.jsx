import { Link } from "@tanstack/react-router";
import { Target } from "lucide-react";
import { formatAmount } from "@/lib/event-utils";

export default function FundProgressCard({ eventId, goal, label, collected }) {
  const percent = goal ? Math.min(100, Math.round((collected / goal) * 100)) : 0;
  const remaining = Math.max(0, goal - collected);

  return (
    <div className="rounded-3xl border border-gold/40 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-plum">Cagnotte</h2>
        <Target className="size-4 text-gold" />
      </div>

      {goal ? (
        <>
          {label ? <p className="mt-1 text-[12px] text-plum/50">{label}</p> : null}
          <p className="mt-3 font-display text-2xl leading-none text-plum">
            {formatAmount(collected)}
          </p>
          <p className="mt-1 text-[12px] text-plum/50">sur {formatAmount(goal)}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-plum/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold-soft to-gold transition-all duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-plum/40">
            {percent} % · {formatAmount(remaining)} restants
          </p>
        </>
      ) : (
        <>
          <p className="mt-3 text-[12px] leading-relaxed text-plum/50">
            Fixez un objectif (lune de miel, meubles, projet familial) et vos invités verront la
            progression sur le faire-part.
          </p>
          <Link
            to="/evenements/$eventId/modifier"
            params={{ eventId }}
            className="mt-4 inline-flex h-9 items-center rounded-full border border-plum/20 px-4 text-[12px] text-plum btn-glass"
          >
            Définir un objectif
          </Link>
        </>
      )}
    </div>
  );
}