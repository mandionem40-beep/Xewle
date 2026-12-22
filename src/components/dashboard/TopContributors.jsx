import { Trophy } from "lucide-react";
import { formatAmount } from "@/lib/event-utils";

export default function TopContributors({ contributors }) {
  const top = contributors?.[0]?.amount || 1;

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-plum">Top contributeurs</h2>
        <Trophy className="size-4 text-gold" />
      </div>

      {contributors?.length ? (
        <ul className="mt-4 space-y-3.5">
          {contributors.map((item, index) => (
            <li key={item.name} className="flex items-center gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-plum/5 text-[11px] font-medium text-plum">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[13px] text-plum">{item.name}</p>
                  <p className="shrink-0 font-display text-[13px] text-plum">
                    {formatAmount(item.amount)}
                  </p>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-plum/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold-soft to-gold"
                    style={{ width: `${Math.max(6, Math.round((item.amount / top) * 100))}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 pb-2 text-[12px] leading-relaxed text-plum/45">
          Aucun cadeau pour l'instant. Vos invités peuvent en envoyer depuis la page du faire-part.
        </p>
      )}
    </div>
  );
}