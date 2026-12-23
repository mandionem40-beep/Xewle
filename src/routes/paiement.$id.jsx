import { useEffect } from "react";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { Check, LoaderCircle, X } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { getPayment } from "@/lib/checkout-fns";
import { formatAmount } from "@/lib/event-utils";

export const Route = createFileRoute("/paiement/$id")({
  loader: async ({ params }) => {
    const payment = await getPayment({ data: { id: params.id } });
    if (!payment) throw notFound();
    return payment;
  },
  head: () => ({ meta: [{ title: "Paiement · Xéwlé" }, { name: "robots", content: "noindex" }] }),
  component: PaymentPage,
});

const VIEWS = {
  paye: { icon: Check, title: "Paiement reçu", className: "bg-emerald-50 text-emerald-700" },
  doublon: { icon: Check, title: "Paiement reçu", className: "bg-emerald-50 text-emerald-700" },
  ouvert: { icon: LoaderCircle, title: "Vérification du paiement", className: "bg-gold/20 text-plum" },
  echoue: { icon: X, title: "Paiement non abouti", className: "bg-rose-50 text-rose-700" },
};

const PAID_TEXT = {
  Ticket: "Votre billet est valable. Gardez-le : il sera scanné à l'entrée.",
  Gift: "Merci ! L'organisateur voit votre geste dès maintenant.",
  PlanActivation: "Votre formule est active.",
  Test: "L'agrégateur répond bien : les paiements arrivent.",
};

const PRIMARY = "btn-plum flex h-12 w-full items-center justify-center rounded-full bg-plum text-[14px] font-medium text-ivory";
const SECONDARY = "btn-glass flex h-11 w-full items-center justify-center rounded-full border border-plum/15 text-[13px] text-plum";

function NextStep({ payment, className, label }) {
  if (payment.code) {
    return (
      <Link to="/ticket/$code" params={{ code: payment.code }} className={className}>
        {label || "Voir mon billet"}
      </Link>
    );
  }
  if (payment.kind === "Gift" && payment.slug) {
    return (
      <Link to="/e/$slug" params={{ slug: payment.slug }} className={className}>
        {label || "Revenir à la page"}
      </Link>
    );
  }
  return (
    <Link to={payment.kind === "Test" ? "/admin" : "/dashboard"} className={className}>
      Revenir à mon espace
    </Link>
  );
}

function PaymentPage() {
  const payment = Route.useLoaderData();
  const router = useRouter();
  const waiting = payment.status === "ouvert";

  // Certains opérateurs mettent quelques secondes à confirmer.
  useEffect(() => {
    if (!waiting) return undefined;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (tries >= 20) clearInterval(timer);
      router.invalidate();
    }, 4000);
    return () => clearInterval(timer);
  }, [waiting, router]);

  const view = VIEWS[payment.status];
  const Icon = view.icon;
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mx-auto flex w-fit items-center gap-2">
          <Logo title="" className="size-11" />
          <span className="font-display text-2xl font-semibold text-plum">Xéwlé</span>
        </Link>
        <section className="surface-card mt-7 rounded-3xl p-7 text-center" aria-live="polite">
          <span className={`mx-auto grid size-16 place-items-center rounded-full ${view.className}`}>
            <Icon className={`size-7 ${waiting ? "animate-spin" : ""}`} />
          </span>
          <h1 className="mt-5 font-display text-2xl text-plum">{view.title}</h1>
          <p className="mt-2 font-display text-3xl text-plum">{formatAmount(payment.amount)}</p>
          {payment.label ? <p className="mt-1 text-[13px] text-plum/65">{payment.label}</p> : null}
          <p className="mt-4 text-[13px] leading-relaxed text-plum/75">
            {waiting
              ? "Si vous venez de payer, patientez un instant : cette page se met à jour toute seule."
              : payment.status === "echoue"
                ? "Le paiement a été annulé ou refusé. Aucun billet ni don n'a été validé."
                : payment.status === "doublon"
                  ? "Cet achat était déjà réglé. Xéwlé a noté ce second paiement pour le rembourser."
                  : PAID_TEXT[payment.kind]}
          </p>
          <div className="mt-6 space-y-2">
            {waiting && payment.url ? (
              <>
                <a href={payment.url} className={PRIMARY}>
                  Reprendre le paiement
                </a>
                <NextStep payment={payment} className={SECONDARY} />
              </>
            ) : (
              <NextStep
                payment={payment}
                className={PRIMARY}
                label={payment.status === "echoue" ? "Réessayer" : undefined}
              />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
