import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, CircleAlert } from "lucide-react";
import ProviderCard from "@/components/admin/ProviderCard";
import { Card } from "@/components/admin/charts";
import { getAdminData } from "@/lib/admin-fns";
import { adminOnly } from "@/lib/admin-guard";
import { PAYMENT_PROVIDERS } from "@/lib/payment-providers";

export const Route = createFileRoute("/_authed/admin/reglages")({
  beforeLoad: adminOnly,
  loader: () => getAdminData(),
  component: SettingsPage,
});

function SettingsPage() {
  const { providers } = Route.useLoaderData();
  const live = providers.find((item) => item.enabled && item.mode === "live");
  const Icon = live ? CheckCircle2 : CircleAlert;
  return (
    <>
      <p className={`rise flex items-start gap-3 rounded-3xl p-5 text-[14px] leading-relaxed ${live ? "bg-emerald-50 text-emerald-900" : "bg-gold/25 text-plum"}`}>
        <Icon className="mt-0.5 size-5 shrink-0" />
        {live
          ? "Les paiements en ligne sont ouverts."
          : "Les paiements en ligne sont fermés. Collez les clés de PayDunya ou PayTech, vérifiez en mode test, puis passez en production."}
      </p>
      <Card title="Agrégateur de paiement" hint="Un seul reçoit l'argent. Les clés restent sur le serveur." index={1}>
        <div className="plum-gradient grid gap-3 rounded-3xl p-3 lg:grid-cols-2">
          {PAYMENT_PROVIDERS.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} config={providers.find((item) => item.provider === provider.id)} />
          ))}
        </div>
      </Card>
      <Card title="Prix et commissions" index={2}>
        <Link to="/admin/formules" className="btn-plum inline-flex h-11 items-center rounded-full bg-plum px-5 text-[13px] font-medium text-ivory">
          Ouvrir les formules
        </Link>
      </Card>
    </>
  );
}
