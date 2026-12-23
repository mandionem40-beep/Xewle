import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { formatAmount, formatEventDate, ticketQrUrl } from "@/lib/event-utils";

export default function TicketCard({ ticket, event, innerRef }) {
  const holder = `${ticket.first_name || ""} ${ticket.last_name || ""}`.trim();

  return (
    <div
      ref={innerRef}
      className="relative overflow-hidden rounded-[26px] border border-plum/15 bg-white shadow-[0_30px_60px_-35px_rgba(91,26,58,0.45)]"
    >
      <div className="plum-gradient px-6 py-5 text-center">
        <p className="text-[9px] uppercase tracking-[0.42em] text-gold">Xéwlé · Billet</p>
        <h2 className="mt-2 font-display text-2xl leading-tight text-ivory">{event.names}</h2>
        <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-ivory/65">
          {formatEventDate(event.event_date)}
        </p>
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-4 px-5 py-5">
        <div className="min-w-0 space-y-3">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-plum/40">Titulaire</p>
            <p className="mt-0.5 truncate font-display text-lg leading-tight text-plum">{holder}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-plum/40">Type de ticket</p>
            <p className="mt-0.5 text-[13px] text-plum">{ticket.type_name}</p>
          </div>
          <div className="flex items-start gap-1.5 text-[12px] text-plum/60">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-gold" />
            <span className="min-w-0">{event.venue_name || event.venue_address || "Lieu à confirmer"}</span>
          </div>
          <p className="inline-flex rounded-full bg-gold/15 px-3 py-1 text-[11px] text-plum">
            {formatAmount(ticket.price)}
          </p>
        </div>

        <div className="shrink-0 text-center">
          <div className="rounded-2xl border border-plum/10 bg-white p-2">
            {ticket.status === "en_attente" || ticket.status === "annule" ? (
              <div className="grid size-[104px] place-items-center rounded-lg bg-ivory px-2 text-center text-[11px] leading-snug text-plum/70 sm:size-[116px]">
                {ticket.status === "annule" ? "Billet annulé" : "QR code après paiement"}
              </div>
            ) : (
              <img
                src={ticket.qr || ticketQrUrl(ticket.code)}
                alt={`QR code ${ticket.code}`}
                crossOrigin="anonymous"
                className="size-[104px] object-contain sm:size-[116px]"
              />
            )}
          </div>
          <p className="mt-2 max-w-[116px] break-words font-mono text-[9px] leading-tight tracking-[0.04em] text-plum/55">
            {ticket.code}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-dashed border-plum/20 px-5 py-3">
        <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.22em] text-plum/40">
          <Ticket className="size-3 text-gold" />
          Présentez ce billet à l'entrée
        </p>
        <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-plum/40">
          <CalendarDays className="size-3 text-gold" />
          Une seule entrée
        </p>
      </div>

      {ticket.status === "utilise" ? (
        <div className="absolute inset-0 grid place-items-center bg-white/55">
          <p className="-rotate-12 rounded-lg border-2 border-destructive/60 px-5 py-2 font-display text-xl uppercase tracking-[0.2em] text-destructive/80">
            Utilisé
          </p>
        </div>
      ) : null}
    </div>
  );
}