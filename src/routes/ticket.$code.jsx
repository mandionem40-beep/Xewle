import { Suspense, lazy, useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AlertTriangle, CalendarDays, MapPin } from "lucide-react";
import PayButton from "@/components/ui/PayButton";
import { payTicket } from "@/lib/checkout-fns";
import { getTicketByCode } from "@/lib/server-fns";
import { formatAmount, formatEventDate } from "@/lib/event-utils";
import { themeStyle } from "@/lib/themes";
import TicketCard from "@/components/ticket/TicketCard";

const TicketDownload = lazy(() => import("@/components/ticket/TicketDownload"));

export const Route = createFileRoute("/ticket/$code")({
  loader: async ({ params }) => {
    const data = await getTicketByCode({ data: { code: params.code } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData ? `Billet · ${loaderData.event.names}` : "Billet · Xéwlé",
      },
      {
        name: "description",
        content: "Votre billet nominatif avec QR code, à présenter à l'entrée de l'événement.",
      },
    ],
  }),
  component: TicketPage,
});

function TicketPage() {
  const { ticket, event, expired, online } = Route.useLoaderData();
  const cardRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen bg-background" style={themeStyle(event.theme, event.palette)}>
      <div className="mx-auto max-w-md px-5 py-9">
        <div className="text-center">
          <Link to="/" className="font-display text-lg tracking-[0.16em] text-plum">
            <span className="inline-flex items-center gap-2">
              <Logo title="" className="size-11" />
              <span className="font-display text-2xl font-semibold tracking-normal text-plum">Xéwlé</span>
            </span>
          </Link>
        </div>

        <div className="mt-6">
          <TicketCard ticket={ticket} event={event} innerRef={cardRef} />
        </div>

        {ticket.status === "en_attente" ? (
          <div className="mt-4 rounded-2xl border border-gold/50 bg-white px-4 py-3.5 text-[13px] leading-relaxed text-plum/75">
            <p className="font-medium text-plum">Paiement en attente</p>
            <p className="mt-1">
              {online
                ? `Il reste ${formatAmount(ticket.price)} à payer. Votre place est gardée 2 h.`
                : `${formatAmount(ticket.price)} à régler à l'entrée. Référence ${ticket.reference}.`}{" "}
              Gardez cette page : le QR code s'affiche dès que le paiement est reçu.
            </p>
            {online ? (
              <PayButton action={() => payTicket({ data: { code: ticket.code } })} className="mt-3 w-full">
                Payer {formatAmount(ticket.price)}
              </PayButton>
            ) : null}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-glass mt-2 h-11 w-full rounded-full text-[13px] font-medium text-plum"
            >
              Actualiser mon billet
            </button>
          </div>
        ) : null}

        {ticket.status === "utilise" ? (
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-plum/15 bg-white px-4 py-3 text-[11px] leading-relaxed text-plum/60">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-gold" />
            Ce billet a déjà été scanné à l'entrée. Il ne peut plus être utilisé.
          </p>
        ) : null}

        {expired ? (
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-plum/15 bg-white px-4 py-3 text-[11px] leading-relaxed text-plum/60">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-gold" />
            L'événement est passé : ce billet n'est plus valable à l'entrée, gardez-le en souvenir.
          </p>
        ) : null}

        <div className="mt-5">
          {mounted && ["valide", "utilise"].includes(ticket.status) ? (
            <Suspense fallback={null}>
              <TicketDownload targetRef={cardRef} code={ticket.code} />
            </Suspense>
          ) : null}
        </div>

        <div className="mt-5 space-y-1.5 rounded-2xl border border-plum/10 bg-white/70 p-4 text-[12px] text-plum/60">
          <p className="flex items-center gap-2">
            <CalendarDays className="size-3.5 text-gold" />
            {formatEventDate(event.event_date)}
          </p>
          {event.venue_name ? (
            <p className="flex items-center gap-2">
              <MapPin className="size-3.5 text-gold" />
              {event.venue_name}
            </p>
          ) : null}
        </div>

        <Link
          to="/e/$slug"
          params={{ slug: event.slug }}
          className="mt-5 flex h-11 items-center justify-center rounded-full border border-plum/20 text-[12px] text-plum btn-glass"
        >
          Voir la page de l'événement
        </Link>
      </div>
    </div>
  );
}