import { useQuery } from "@tanstack/react-query";
import { Crown } from "lucide-react";
import { formatAmount } from "@/lib/event-utils";
import { planLabel } from "@/lib/plans";
import { getPricing } from "@/lib/pricing-fns";

export default function PlanStatus({ plan }) {
  const waiting = plan?.waiting;
  const { data: pricing } = useQuery({
    queryKey: ["pricing"],
    queryFn: () => getPricing(),
    enabled: Boolean(waiting),
    staleTime: 300000,
  });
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
          <p>
            {pricing?.payment_number || pricing?.orange_number
              ? `Envoyez ${formatAmount(waiting.price)} ${[
                  pricing.payment_number && `par Wave au ${pricing.payment_number}`,
                  pricing.orange_number && `par Orange Money au ${pricing.orange_number}`,
                ]
                  .filter(Boolean)
                  .join(" ou ")}, avec la référence `
              : `Montant : ${formatAmount(waiting.price)}. Référence de votre demande : `}
            <span className="whitespace-nowrap font-medium text-plum">{waiting.reference}</span>. La formule
            s'active dès que Xéwlé a reçu le paiement.
          </p>
        ) : null}
      </div>
    </div>
  );
}
