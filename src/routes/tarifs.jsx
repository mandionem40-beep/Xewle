import { usePageVisit } from "@/lib/use-page-visit";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Crown, Sparkles, Wallet } from "lucide-react";
import SiteHeader from "@/components/site/SiteHeader";
import OrganizerNav from "@/components/nav/OrganizerNav";
import SiteFooter from "@/components/site/SiteFooter";
import { getPricing } from "@/lib/pricing-fns";
import { PLANS, planPrice, planRates } from "@/lib/plans";
import { formatAmount } from "@/lib/event-utils";

export const Route = createFileRoute("/tarifs")({
  loader: () => getPricing(),
  head: () => ({
    meta: [
      { title: "Tarifs · Xéwlé" },
      {
        name: "description",
        content:
          "L'acheteur paie uniquement le prix du ticket. La commission Xéwlé est déduite des recettes de l'organisateur : 6 % en Découverte, 4 % avec le Pack Événement, 3 % en Pro.",
      },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  usePageVisit("tarifs");
  const pricing = Route.useLoaderData();
  const example = planRates(pricing, "decouverte");
  const gross = 500000;
  const fee = Math.round((gross * example.tickets) / 100);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="px-5 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-gold">Tarifs</p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-plum sm:text-5xl">
            Vous ne payez que sur ce que vous encaissez
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[14px] leading-relaxed text-plum/60">
            L'acheteur paie uniquement le prix du ticket : aucun frais de service ne lui est ajouté.
            La commission Xéwlé est déduite de chaque paiement encaissé pour vous.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
          {PLANS.map((plan) => {
            const featured = plan.id === "pack";
            const rates = planRates(pricing, plan.id);
            const price = planPrice(pricing, plan.id);

            return (
              <article
                key={plan.id}
                className={`relative flex flex-col overflow-hidden rounded-3xl p-6 sm:p-7 ${
                  featured
                    ? "border border-gold/50 bg-plum text-ivory"
                    : "border border-plum/10 bg-white"
                }`}
              >
                {featured ? (
                  <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-gold/20 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-gold">
                    <Crown className="size-3" /> Sans abonnement
                  </span>
                ) : null}

                <p
                  className={`text-[10px] uppercase tracking-[0.2em] ${
                    featured ? "text-ivory/45" : "text-plum/40"
                  }`}
                >
                  {plan.label}
                </p>
                <p
                  className={`mt-3 font-display text-4xl ${
                    featured ? "text-ivory" : "text-plum"
                  }`}
                >
                  {price ? formatAmount(price) : "Gratuit"}
                </p>
                <p className={`mt-1 text-[12px] ${featured ? "text-ivory/50" : "text-plum/50"}`}>
                  {plan.priceSuffix}
                </p>

                <p
                  className={`mt-3 text-[12px] leading-relaxed ${
                    featured ? "text-ivory/65" : "text-plum/60"
                  }`}
                >
                  {plan.description}
                </p>

                <div
                  className={`mt-4 rounded-2xl px-3 py-2.5 ${
                    featured ? "bg-ivory/10" : "bg-gold/10"
                  }`}
                >
                  <p
                    className={`text-[9px] uppercase tracking-[0.18em] ${
                      featured ? "text-ivory/45" : "text-plum/45"
                    }`}
                  >
                    Commission Xéwlé
                  </p>
                  <p
                    className={`mt-1 text-[12px] ${
                      featured ? "text-gold-soft" : "text-plum/70"
                    }`}
                  >
                    {rates.tickets} % sur les tickets · {rates.gifts} % sur les cadeaux
                  </p>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map((item) => (
                    <li
                      key={item}
                      className={`flex items-start gap-2 text-[13px] ${
                        featured ? "text-ivory/80" : "text-plum/70"
                      }`}
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-gold" />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/dashboard"
                  className={`mt-7 flex h-11 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition ${
                    featured
                      ? "bg-gold text-plum-deep btn-gold"
                      : "bg-plum text-ivory btn-plum"
                  }`}
                >
                  {plan.id === "decouverte" ? (
                    <>
                      <Sparkles className="size-3.5" />
                      Créer mon événement
                    </>
                  ) : (
                    <>
                      Activer dans mon espace
                      <ArrowRight className="size-3.5" />
                    </>
                  )}
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mx-auto mt-10 max-w-3xl surface-card rounded-3xl p-6 sm:p-7">
          <div className="flex items-center gap-2">
            <Wallet className="size-4 text-gold" />
            <p className="eyebrow text-gold">Exemple</p>
          </div>
          <h2 className="mt-2 font-display text-2xl text-plum">Comment votre solde est calculé</h2>

          <div className="mt-4 space-y-2 text-[13px] text-plum/70">
            <div className="flex items-baseline justify-between gap-4">
              <span>100 tickets à 5 000 FCFA · recettes brutes</span>
              <span className="shrink-0 font-medium text-plum">{formatAmount(gross)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span>Commission Xéwlé {example.tickets} %</span>
              <span className="shrink-0 text-plum/60">− {formatAmount(fee)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-plum/10 pt-2">
              <span className="text-plum">Net à retirer</span>
              <span className="shrink-0 font-display text-lg text-plum">
                {formatAmount(gross - fee)}
              </span>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-plum/45">
            L'acheteur a payé exactement le prix du ticket. Avec le Pack Événement la commission
            tombe à {planRates(pricing, "pack").tickets} %, et à {planRates(pricing, "pro").tickets} %
            avec Pro. Les cadeaux suivent la même logique : {planRates(pricing, "decouverte").gifts} %,
            {" "}{planRates(pricing, "pack").gifts} % puis {planRates(pricing, "pro").gifts} %.
          </p>
        </div>

        <p className="mx-auto mt-8 max-w-xl text-center text-[11px] leading-relaxed text-plum/45">
          Aucun abonnement obligatoire : un événement se prépare souvent une seule fois. La formule
          se choisit événement par événement, et les commissions sont déduites de chaque paiement
          reçu en ligne.
        </p>
      </main>
      <SiteFooter />
      <OrganizerNav />
    </div>
  );
}