import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgePercent, Crown, Gift, PackageOpen } from "lucide-react";
import { Card, Donut, Metric } from "@/components/admin/charts";
import CommissionCard from "@/components/admin/CommissionCard";
import { PLAN_COLORS } from "@/components/admin/labels";
import PlanRequests from "@/components/admin/PlanRequests";
import { getAdminData } from "@/lib/admin-fns";
import { withReport } from "@/lib/admin-guard";
import { formatAmount } from "@/lib/event-utils";
import { periodText } from "@/lib/periods";
import { planLabel } from "@/lib/plans";

export const Route = createFileRoute("/_authed/admin/formules")({
  ...withReport,
  loader: async (options) => {
    const [report, admin] = await Promise.all([withReport.loader(options), getAdminData()]);
    return { report, admin, days: options.deps.days };
  },
  component: PlansPage,
});

function PlansPage() {
  const { report, admin, days } = Route.useLoaderData();
  const count = (id) => report.plans?.[id] ?? 0;
  const total = count("decouverte") + count("pack") + count("pro");
  const paying = count("pack") + count("pro");
  const earned = (id) => Number(report.earned_by?.[id] ?? 0);
  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric index={0} icon={Gift} label="Formule gratuite" value={count("decouverte")} hint="comptes Découverte" />
        <Metric index={1} icon={PackageOpen} label="Pack Événement" value={count("pack")} hint={`${formatAmount(earned("pack"))} ${periodText(days)}`} />
        <Metric index={2} icon={Crown} label="Abonnés Pro" value={count("pro")} hint={`${formatAmount(earned("pro"))} ${periodText(days)}`} />
        <Metric index={3} icon={BadgePercent} label="Comptes payants" value={total ? Math.round((paying / total) * 100) : 0} format={(value) => `${value} %`} hint={`${paying} sur ${total}`} />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Répartition des comptes" hint="Une formule offerte compte comme sa formule" index={2}>
          <Donut center="comptes" items={["decouverte", "pack", "pro"].map((id) => ({ label: id === "decouverte" ? "Gratuit" : planLabel(id), value: count(id), color: PLAN_COLORS[id] }))} />
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              ["decouverte", "Voir les gratuits"],
              ["pack", "Voir les Pack"],
              ["pro", "Voir les Pro"],
            ].map(([formule, label]) => (
              <Link key={formule} to="/admin/utilisateurs" search={{ formule }} className="btn-glass inline-flex h-11 items-center rounded-full border border-plum/15 px-4 text-[13px]">
                {label}
              </Link>
            ))}
          </div>
        </Card>
        <Card title="Formules en attente" hint="Elles s'activent seules dès que le paiement en ligne arrive" index={3}>
          <PlanRequests requests={admin.planRequests} />
        </Card>
      </div>
      <Card title="Prix et commissions" hint="S'applique aux prochains paiements, jamais aux anciens" index={4}>
        <CommissionCard pricing={admin.pricing} />
      </Card>
    </>
  );
}
