import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { WithdrawalQueue } from "@/components/admin/CashDesk";
import { adminOnly } from "@/lib/admin-guard";
import { getCashDesk } from "@/lib/cashier-fns";
import { formatAmount } from "@/lib/event-utils";

export const Route = createFileRoute("/_authed/admin/retraits")({
  beforeLoad: adminOnly,
  loader: () => getCashDesk(),
  component: WithdrawalsPage,
});

function WithdrawalsPage() {
  const { withdrawals } = Route.useLoaderData();
  const total = withdrawals.reduce((sum, item) => sum + item.amount, 0);
  return (
    <>
      <section className="plum-gradient grain rise rounded-3xl p-6 text-ivory">
        <p className="text-[13px] text-ivory/80">Argent à envoyer</p>
        <p className="mt-1 font-display text-4xl text-gold-soft">{formatAmount(total)}</p>
        <p className="mt-2 text-[13px] text-ivory/80">
          {withdrawals.length ? `${withdrawals.length} demande${withdrawals.length > 1 ? "s" : ""} en attente` : "Aucune demande en attente"}
        </p>
      </section>
      <p className="flex items-start gap-3 rounded-2xl bg-gold/20 px-4 py-3 text-[13px] leading-relaxed text-plum">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" />
        <span>
          Envoyez d'abord l'argent depuis votre agrégateur, puis validez ici. Les retraits déjà envoyés sont dans{" "}
          <Link to="/admin/argent" className="underline">
            Argent
          </Link>
          .
        </span>
      </p>
      <WithdrawalQueue withdrawals={withdrawals} />
    </>
  );
}
