import { formatAmount, formatShortDate } from "@/lib/event-utils";
import { providerLabel, WITHDRAWAL_STATUS } from "@/lib/payment-providers";

export default function WithdrawalList({ withdrawals }) {
  if (!withdrawals?.length) {
    return (
      <p className="mt-5 border-t border-ivory/10 pt-4 text-[11px] text-ivory/45">
        Aucune demande de retrait pour le moment.
      </p>
    );
  }

  return (
    <div className="mt-6 border-t border-ivory/10 pt-4">
      <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/40">Mes demandes</p>
      <ul className="mt-3 space-y-2">
        {withdrawals.map((request) => {
          const status = WITHDRAWAL_STATUS[request.status] ?? WITHDRAWAL_STATUS.en_attente;
          return (
            <li
              key={request.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ivory/10 bg-ivory/5 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-display text-base text-ivory">{formatAmount(request.amount)}</p>
                <p className="text-[11px] text-ivory/45">
                  {providerLabel(request.method)} · {request.phone}
                  {request.created_date ? ` · ${formatShortDate(request.created_date.slice(0, 10))}` : ""}
                </p>
                {request.note ? <p className="mt-1 text-[12px] text-ivory/70">{request.note}</p> : null}
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${status.className}`}>
                {status.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}