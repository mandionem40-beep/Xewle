import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { getAdminData } from "@/lib/admin-fns";
import { getCashDesk } from "@/lib/cashier-fns";
import { PAYMENT_PROVIDERS } from "@/lib/payment-providers";
import { formatAmount } from "@/lib/event-utils";
import { PaymentQueue, WithdrawalQueue } from "@/components/admin/CashDesk";
import AdminOverview from "@/components/admin/AdminOverview";
import CommissionCard from "@/components/admin/CommissionCard";
import PlanRequests from "@/components/admin/PlanRequests";
import ProviderCard from "@/components/admin/ProviderCard";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "Super administrateur · Xéwlé" }] }),
  loader: async () => {
    const [data, desk] = await Promise.all([getAdminData(), getCashDesk()]);
    return { ...data, ...desk };
  },
  component: AdminPage,
});

function AdminPage() {
  const data = Route.useLoaderData();

  if (!data.allowed) {
    return (
      <div className="mx-auto max-w-md surface-card rounded-3xl p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-plum/5 text-plum">
          <Lock className="size-5" />
        </span>
        <h1 className="mt-5 font-display text-2xl text-plum">Espace réservé</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-plum/55">
          Cette page est réservée au propriétaire de la plateforme Xéwlé.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex h-10 items-center rounded-full bg-plum px-5 text-[12px] font-medium text-ivory"
        >
          Retour à mes événements
        </Link>
      </div>
    );
  }

  const { overview, providers, pricing, planRequests, payments, withdrawals } = data;
  const canCollect = Boolean(pricing.payment_number || pricing.orange_number);

  return (
    <div className="space-y-6">
      <section className="plum-gradient grain overflow-hidden rounded-3xl p-6 text-ivory sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2 text-gold-soft">
              <Sparkles className="size-3.5" />
              Super administrateur
            </p>
            <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
              Pilotage de la plateforme
            </h1>
            <p className="mt-2 max-w-md text-[12px] leading-relaxed text-ivory/55">
              Moyens de paiement, clés d'API et santé de Xéwlé. Les clés secrètes sont masquées et ne
              quittent jamais le serveur en clair.
            </p>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
            <ShieldCheck className="size-5" />
          </span>
        </div>

        <div className="mt-7">
          <AdminOverview overview={overview} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2">
          <div className="glass-dark rounded-2xl px-4 py-3">
            <p className="text-[12px] text-ivory/75">Cadeaux confirmés</p>
            <p className="mt-1.5 font-display text-lg text-gold-soft">{formatAmount(overview.gifts)}</p>
          </div>
          <div className="glass-dark rounded-2xl px-4 py-3">
            <p className="text-[12px] text-ivory/75">Montant des billets payés</p>
            <p className="mt-1.5 font-display text-lg text-gold-soft">
              {formatAmount(overview.revenue)}
            </p>
          </div>
        </div>
      </section>

      {canCollect ? null : (
        <a
          href="#encaissement"
          className="flex items-start gap-3 rounded-3xl border border-gold/60 bg-gold/15 p-5 text-[13px] leading-relaxed text-plum"
        >
          <Wallet className="mt-0.5 size-5 shrink-0" />
          <span>
            <span className="font-medium">Ajoutez votre numéro Wave ou Orange Money.</span> Tant qu'il manque, les
            acheteurs ne peuvent payer qu'en espèces.
          </span>
        </a>
      )}

      <section>
        <p className="eyebrow text-gold">Caisse</p>
        <h2 className="mt-2 font-display text-2xl text-plum">Paiements à vérifier</h2>
        <p className="mt-1 text-[12px] text-plum/65">
          Retrouvez la référence dans votre Wave ou Orange Money avant de confirmer. Une place non confirmée est
          libérée après 24 h.
        </p>
        <PaymentQueue payments={payments} />
      </section>

      <section>
        <p className="eyebrow text-gold">Retraits</p>
        <h2 className="mt-2 font-display text-2xl text-plum">Argent à envoyer</h2>
        <WithdrawalQueue withdrawals={withdrawals} />
      </section>

      <section>
        <p className="eyebrow text-gold">Formules</p>
        <h2 className="mt-2 font-display text-2xl text-plum">Pack et Pro à activer</h2>
        <PlanRequests requests={planRequests} />
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-gold">Moyens de paiement</p>
            <h2 className="mt-2 font-display text-2xl text-plum">Fournisseurs & API</h2>
          </div>
          <p className="text-[11px] text-plum/45">{formatAmount(overview.pendingAmount)} à reverser</p>
        </div>

        <div className="plum-gradient grain mt-4 space-y-3 rounded-3xl p-3 sm:p-4">
          {PAYMENT_PROVIDERS.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              config={providers.find((item) => item.provider === provider.id)}
            />
          ))}
        </div>
      </section>

      <section id="encaissement" className="scroll-mt-20">
        <div>
          <p className="eyebrow text-gold">Modèle économique</p>
          <h2 className="mt-2 font-display text-2xl text-plum">Commissions & formules</h2>
        </div>
        <div className="mt-4">
          <CommissionCard pricing={pricing} />
        </div>
      </section>
    </div>
  );
}