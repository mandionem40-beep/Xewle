import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { savePricing } from "@/lib/pricing-fns";
import { PLANS } from "@/lib/plans";

const inputClass = "border-ivory/20 bg-ivory/10 text-[12px] text-ivory placeholder:text-ivory/30";

export default function CommissionCard({ pricing }) {
  const router = useRouter();
  const [commissions, setCommissions] = useState(pricing.commissions);
  const [packPrice, setPackPrice] = useState(pricing.pack_price);
  const [proPrice, setProPrice] = useState(pricing.pro_price);

  const [paymentNumber, setPaymentNumber] = useState(pricing.payment_number ?? "");

  const mutation = useMutation({
    mutationFn: (payload) => savePricing({ data: payload }),
    onSuccess: () => {
      toast.success("Barème enregistré.");
      router.invalidate();
    },
    onError: () => toast.error("Enregistrement impossible."),
  });

  const setRate = (plan, field, value) =>
    setCommissions((current) => ({
      ...current,
      [plan]: { ...current[plan], [field]: Number(value) },
    }));

  const save = () =>
    mutation.mutate({
      commissions,
      pack_price: Number(packPrice) || 0,
      pro_price: Number(proPrice) || 0,
      payment_number: paymentNumber.trim(),
    });

  return (
    <section className="plum-gradient grain rounded-3xl p-5 text-ivory sm:p-6">
      <p className="eyebrow text-gold-soft">Commissions</p>
      <h2 className="mt-2 font-display text-2xl">Barème par formule</h2>
      <p className="mt-2 max-w-lg text-[12px] leading-relaxed text-ivory/55">
        L'acheteur ne paie jamais de frais : la commission est déduite des recettes de
        l'organisateur au moment du retrait.
      </p>

      <div className="mt-5 space-y-3">
        {PLANS.map((plan) => (
          <div key={plan.id} className="rounded-2xl border border-ivory/10 bg-ivory/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-[15px] text-ivory">{plan.label}</p>
              {plan.id === "decouverte" ? (
                <p className="text-[11px] uppercase tracking-[0.14em] text-ivory/40">Gratuit</p>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-ivory/40">
                    Prix (FCFA)
                  </span>
                  <Input
                    type="number"
                    min={0}
                    step={500}
                    value={plan.id === "pack" ? packPrice : proPrice}
                    onChange={(event) =>
                      plan.id === "pack"
                        ? setPackPrice(event.target.value)
                        : setProPrice(event.target.value)
                    }
                    className={`h-8 w-28 ${inputClass}`}
                  />
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-ivory/40">
                  Tickets (%)
                </p>
                <Input
                  type="number"
                  min={0}
                  max={30}
                  step={0.5}
                  value={commissions[plan.id]?.tickets ?? 0}
                  onChange={(event) => setRate(plan.id, "tickets", event.target.value)}
                  className={`mt-1 h-9 ${inputClass}`}
                />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-ivory/40">
                  Cadeaux (%)
                </p>
                <Input
                  type="number"
                  min={0}
                  max={30}
                  step={0.5}
                  value={commissions[plan.id]?.gifts ?? 0}
                  onChange={(event) => setRate(plan.id, "gifts", event.target.value)}
                  className={`mt-1 h-9 ${inputClass}`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="text-[12px] text-ivory/75">Numéro Wave ou Orange Money où vous recevez le Pack et le Pro</span>
        <Input
          type="tel"
          value={paymentNumber}
          onChange={(event) => setPaymentNumber(event.target.value)}
          placeholder="77 000 00 00"
          maxLength={40}
          className={`mt-1.5 h-11 ${inputClass}`}
        />
      </label>

      <button
        type="button"
        onClick={save}
        disabled={mutation.isPending}
        className="btn-gold bg-gold mt-4 inline-flex h-11 items-center justify-center rounded-full px-5 text-[13px] font-medium text-plum disabled:opacity-50"
      >
        {mutation.isPending ? "Enregistrement…" : "Enregistrer le barème"}
      </button>
    </section>
  );
}