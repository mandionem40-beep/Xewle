import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, Copy, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { decidePayment, decideWithdrawal } from "@/lib/cashier-fns";
import { copyText } from "@/lib/clipboard";
import { formatAmount } from "@/lib/event-utils";
import { providerLabel } from "@/lib/payment-providers";

const formatWhen = (value) =>
  new Date(value).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const ACCEPT = "btn-plum inline-flex h-11 items-center justify-center gap-2 rounded-full text-[13px] font-medium text-ivory disabled:opacity-50";
const REFUSE = "btn-glass h-11 rounded-full border border-plum/15 text-[13px] text-plum disabled:opacity-50";

const Empty = ({ children }) => (
  <p className="surface-card mt-4 rounded-3xl p-5 text-[13px] text-plum/60">{children}</p>
);

function useDecision(action, messages) {
  const router = useRouter();
  return useMutation({
    mutationFn: (payload) => action({ data: payload }),
    onSuccess: (_result, { accept }) => {
      toast.success(accept ? messages.accepted : messages.refused);
      return router.invalidate();
    },
    onError: (issue) => toast.error(issue?.message || "L'opération a échoué. Réessayez."),
  });
}

export function PaymentQueue({ payments }) {
  const decision = useDecision(decidePayment, {
    accepted: "Paiement confirmé et ajouté au solde de l'organisateur.",
    refused: "Paiement marqué comme non reçu.",
  });
  if (!payments.length) return <Empty>Aucun paiement à vérifier.</Empty>;

  return (
    <ul className="mt-4 grid gap-3 lg:grid-cols-2">
      {payments.map((item) => (
        <li key={item.id} className="surface-card rounded-3xl p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="min-w-0 truncate font-display text-lg text-plum">{item.payer}</p>
            <p className="shrink-0 font-display text-lg text-plum">{formatAmount(item.amount)}</p>
          </div>
          <p className="mt-1 break-words text-[12px] text-plum/65">
            {item.label}
            {item.event ? ` · ${item.event}` : ""}
          </p>
          <p className="mt-1 text-[12px] text-plum/65">
            {providerLabel(item.method)} · {formatWhen(item.created_date)}
            {item.phone ? ` · ${item.phone}` : ""}
          </p>
          <p className="mt-2 text-[13px] text-plum">
            Référence <span className="font-medium">{item.reference}</span>
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={decision.isPending}
              onClick={() => decision.mutate({ kind: item.kind, id: item.id, accept: true })}
              className={ACCEPT}
            >
              <Check className="size-4" /> Argent reçu
            </button>
            <button
              type="button"
              disabled={decision.isPending}
              onClick={() => decision.mutate({ kind: item.kind, id: item.id, accept: false })}
              className={REFUSE}
            >
              Non reçu
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function WithdrawalCard({ item, decision }) {
  const [refusing, setRefusing] = useState(false);
  const [note, setNote] = useState("");
  const Shield = item.covered ? ShieldCheck : ShieldAlert;

  return (
    <li className="surface-card rounded-3xl p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate font-display text-lg text-plum">{item.organizer}</p>
        <p className="shrink-0 font-display text-xl text-plum">{formatAmount(item.amount)}</p>
      </div>
      <p className="mt-1 break-words text-[12px] text-plum/65">
        {item.email} · {formatWhen(item.created_date)} · {item.reference}
      </p>

      <button
        type="button"
        onClick={() => copyText(item.phone, "Numéro copié")}
        className="btn-glass mt-3 flex h-12 w-full items-center justify-between gap-3 rounded-full border border-plum/15 px-5 text-[14px] text-plum"
      >
        <span className="truncate">
          {providerLabel(item.method)} · <span className="font-medium">{item.phone}</span>
        </span>
        <Copy className="size-4 shrink-0 text-gold" />
      </button>

      <p
        className={`mt-3 flex items-start gap-2 rounded-2xl px-3.5 py-3 text-[12px] leading-relaxed ${
          item.covered ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
        }`}
      >
        <Shield className="mt-px size-4 shrink-0" />
        {item.covered
          ? `L'argent est disponible. Il restera ${formatAmount(item.remaining)} sur son solde.`
          : `Il manque ${formatAmount(-item.remaining)} : l'argent encaissé ne couvre pas ce retrait.`}
      </p>

      {refusing ? (
        <div className="mt-3 space-y-2">
          <Input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={200}
            placeholder="Motif, visible par l'organisateur"
            className="h-11 border-plum/15 bg-ivory/40 text-plum"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={decision.isPending || !note.trim()}
              onClick={() => decision.mutate({ id: item.id, accept: false, note: note.trim() })}
              className={ACCEPT}
            >
              Confirmer le refus
            </button>
            <button type="button" onClick={() => setRefusing(false)} className={REFUSE}>
              Retour
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-[1.4fr_1fr] gap-2">
          <button
            type="button"
            disabled={decision.isPending || !item.covered}
            onClick={() => decision.mutate({ id: item.id, accept: true })}
            className={ACCEPT}
          >
            <Check className="size-4" /> J'ai envoyé l'argent
          </button>
          <button type="button" disabled={decision.isPending} onClick={() => setRefusing(true)} className={REFUSE}>
            Refuser
          </button>
        </div>
      )}
    </li>
  );
}

export function WithdrawalQueue({ withdrawals }) {
  const decision = useDecision(decideWithdrawal, {
    accepted: "Retrait validé.",
    refused: "Retrait refusé, l'argent revient sur le solde.",
  });
  if (!withdrawals.length) return <Empty>Aucun retrait demandé.</Empty>;
  return (
    <ul className="mt-4 grid gap-3 lg:grid-cols-2">
      {withdrawals.map((item) => (
        <WithdrawalCard key={item.id} item={item} decision={decision} />
      ))}
    </ul>
  );
}
