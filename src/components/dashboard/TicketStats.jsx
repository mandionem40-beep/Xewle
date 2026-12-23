import { Ticket, TrendingUp, UserCheck, Users } from "lucide-react";
import StatTile from "@/components/dashboard/StatTile";
import { formatAmount } from "@/lib/event-utils";

export default function TicketStats({ stats }) {
  const types = stats.ticketTypes ?? [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Ticket} label="Billets payés" value={stats.ticketsSold} hint={stats.ticketsWaiting ? `${stats.ticketsWaiting} non terminés` : "Tous types"} />
        <StatTile icon={TrendingUp} label="Montant des billets" value={stats.revenue} format={formatAmount} hint={stats.waitingAmount ? `${formatAmount(stats.waitingAmount)} non terminés` : "Paiements confirmés"} />
        <StatTile
          icon={UserCheck}
          label="Utilisés"
          value={stats.ticketsUsed}
          hint="Scannés à l'entrée"
        />
        <StatTile
          icon={Users}
          label="Restants"
          value={stats.ticketsRemaining}
          hint="Encore valables"
        />
      </div>

      {types.length ? (
        <div className="surface-card rounded-3xl p-5">
          <h2 className="font-display text-lg text-plum">Par type de ticket</h2>
          <div className="mt-4 space-y-3">
            {types.map((type) => {
              const ratio = type.quantity ? Math.min(100, Math.round((type.sold / type.quantity) * 100)) : 0;
              return (
                <div key={type.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="min-w-0 truncate text-[13px] text-plum">{type.name}</p>
                    <p className="shrink-0 text-[11px] text-plum/50">
                      {type.sold}/{type.quantity} · {formatAmount(type.revenue)}
                    </p>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-plum/10">
                    <div className="h-full origin-left animate-[meter-grow_0.9s_cubic-bezier(0.22,1,0.36,1)] rounded-full bg-plum" style={{ width: `${ratio}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}