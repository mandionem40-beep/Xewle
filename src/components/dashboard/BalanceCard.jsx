import { useState } from "react";
import { ArrowDownToLine, Wallet } from "lucide-react";
import CountUp from "@/components/metrics/CountUp";
import { formatAmount } from "@/lib/event-utils";
import WithdrawalDialog from "@/components/dashboard/WithdrawalDialog";
import WithdrawalList from "@/components/dashboard/WithdrawalList";

export default function BalanceCard({ finances }) {
  const [open, setOpen] = useState(false);
  const {
    net,
    gross,
    giftTotal,
    ticketTotal,
    commission,
    pending,
    available,
    withdrawn,
    withdrawals,
  } = finances;

  return (
    <section className="plum-gradient grain rounded-3xl p-6 text-ivory sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-gold-soft">Solde net</p>
          <p className="mt-3 font-display text-4xl leading-none">
            <CountUp value={net} format={formatAmount} />
          </p>
          <p className="mt-2 text-[12px] text-ivory/55">
            Recettes brutes {formatAmount(gross)} · commission Xéwlé {formatAmount(commission)}
          </p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
          <Wallet className="size-5" />
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="glass-dark rounded-2xl px-4 py-3">
          <p className="text-[11px] text-ivory/70">Cadeaux bruts</p>
          <p className="mt-1.5 font-display text-lg">{formatAmount(giftTotal)}</p>
        </div>
        <div className="glass-dark rounded-2xl px-4 py-3">
          <p className="text-[11px] text-ivory/70">Tickets bruts</p>
          <p className="mt-1.5 font-display text-lg">{formatAmount(ticketTotal)}</p>
        </div>
        <div className="glass-dark rounded-2xl px-4 py-3">
          <p className="text-[11px] text-ivory/70">Commission</p>
          <p className="mt-1.5 font-display text-lg text-gold-soft">− {formatAmount(commission)}</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-ivory/40">Taux du jour de chaque paiement</p>
        </div>
        <div className="glass-dark rounded-2xl px-4 py-3">
          <p className="text-[11px] text-ivory/70">Déjà retiré</p>
          <p className="mt-1.5 font-display text-lg">{formatAmount(withdrawn)}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-ivory/60">
          Disponible au retrait :{" "}
          <span className="font-medium text-gold-soft">{formatAmount(available)}</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={available <= 0}
          className="btn-gold bg-gold inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium text-plum disabled:opacity-40"
        >
          <ArrowDownToLine className="size-4" />
          Demander un retrait
        </button>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-ivory/65">
        {pending ? `${formatAmount(pending)} en cours de vérification. ` : ""}
        Votre numéro n'est jamais affiché sur vos pages. Les espèces reçues en main propre ne figurent pas ici.
      </p>

      <WithdrawalList withdrawals={withdrawals} />

      <WithdrawalDialog open={open} onOpenChange={setOpen} available={available} />
    </section>
  );
}