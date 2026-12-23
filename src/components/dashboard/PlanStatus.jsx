import { Crown } from "lucide-react";
import PayButton from "@/components/ui/PayButton";
import { payPlan } from "@/lib/checkout-fns";
import { formatAmount } from "@/lib/event-utils";
import { planLabel } from "@/lib/plans";

export default function PlanStatus({ plan }) {
  const waiting = plan?.waiting;
  if (!plan || (!waiting && plan.active === "decouverte")) return null;

  return (
    <div className="surface-card flex items-start gap-3 rounded-3xl p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/20 text-plum">
        <Crown className="size-[1.1rem]" />
      </span>
      <div className="min-w-0 text-[13px] leading-relaxed text-plum/75">
        <p className="font-medium text-plum">
          {waiting ? `${planLabel(waiting.plan)} : en attente de paiement` : `${planLabel(plan.active)} active`}
        </p>
        {waiting ? (
          <>
            <p>La formule s'active dès que le paiement est reçu.</p>
            <PayButton action={() => payPlan({ data: { id: waiting.id } })} className="mt-3">
              Payer {formatAmount(waiting.price)}
            </PayButton>
          </>
        ) : null}
      </div>
    </div>
  );
}
