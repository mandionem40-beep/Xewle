import { useQuery } from "@tanstack/react-query";
import { getPricing } from "@/lib/pricing-fns";
import { DEFAULT_PRICING, PLANS, planPrice, planRates } from "@/lib/plans";
import { formatAmount } from "@/lib/event-utils";

export default function PlanPicker({ value, onChange }) {
  const { data } = useQuery({
    queryKey: ["pricing"],
    queryFn: () => getPricing(),
    staleTime: 300000,
  });
  const pricing = data ?? DEFAULT_PRICING;

  return (
    <div className="space-y-3">
      {PLANS.map((plan) => {
        const rates = planRates(pricing, plan.id);
        const price = planPrice(pricing, plan.id);
        const selected = value === plan.id;
        return (
          <button
            key={plan.id}
            type="button"
            onClick={() => onChange(plan.id)}
            className={`w-full rounded-2xl border p-4 text-left transition ${
              selected
                ? "border-plum bg-plum/5 ring-1 ring-plum/20"
                : "border-plum/15 hover:border-plum/35"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-[15px] text-plum">{plan.label}</p>
              <p className="text-[12px] text-plum/60">
                {price ? formatAmount(price) : "Gratuit"}
              </p>
            </div>
            <p className="mt-1 text-[11px] text-plum/50">
              Commission {rates.tickets} % tickets · {rates.gifts} % cadeaux
            </p>
          </button>
        );
      })}

      <p className="rounded-xl bg-gold/10 px-3 py-2.5 text-[11px] leading-relaxed text-plum/60">
        L'acheteur paie uniquement le prix du ticket. Pack et Pro s'activent après réception de votre paiement ; en attendant, votre page fonctionne avec la formule Découverte.
      </p>
    </div>
  );
}