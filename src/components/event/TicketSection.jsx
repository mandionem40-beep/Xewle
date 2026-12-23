import { useState } from "react";
import { Ticket } from "lucide-react";
import TicketDialog from "@/components/event/TicketDialog";
import { formatAmount, isPastDate } from "@/lib/event-utils";

export default function TicketSection({ event }) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const types = event.ticket_types ?? [];
  const closed = isPastDate(event.event_date);

  if (!types.length) return null;

  return (
    <section id="billets" className="px-5 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="eyebrow text-gold">Billetterie</p>
          <h2 className="mt-3 font-display text-3xl text-plum sm:text-4xl">Choisissez votre place</h2>
          <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-plum/55">
            Un ticket nominatif, avec QR code, vérifié à l'entrée de l'événement.
          </p>
        </div>

        <div className="mt-9 space-y-3">
          {types.map((type) => {
            const soldOut = type.remaining <= 0;
            return (
              <div
                key={type.id}
                className="flex flex-col gap-3 surface-card rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-xl text-plum">{type.name}</h3>
                    {soldOut ? (
                      <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-destructive">
                        Épuisé
                      </span>
                    ) : null}
                  </div>
                  {type.description ? (
                    <p className="mt-1 text-[12px] leading-relaxed text-plum/55">{type.description}</p>
                  ) : null}
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-plum/40">
                    {soldOut
                      ? "Plus de place"
                      : `${type.remaining} place${type.remaining > 1 ? "s" : ""} restante${type.remaining > 1 ? "s" : ""}`}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="sm:text-right">
                    <p className="whitespace-nowrap font-display text-2xl text-plum">
                      {formatAmount(type.current_price ?? type.price)}
                    </p>
                    {type.early_active ? (
                      <p className="text-[11px] text-plum/45">
                        Early-bird ·{" "}
                        <span className="line-through">{formatAmount(type.price)}</span>
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    disabled={soldOut || closed || (!event.online_payment && (type.current_price ?? type.price) > 0)}
                    onClick={() => {
                      setSelectedId(type.id);
                      setOpen(true);
                    }}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-plum px-5 text-[13px] font-medium text-ivory btn-plum disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Ticket className="size-4" />
                    Choisir
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-plum/45">
          {closed
            ? "La billetterie est fermée : l'événement est passé."
            : event.online_payment
              ? "Paiement par Wave, Orange Money ou carte · prix final sans frais ajouté · billet délivré dès le paiement reçu."
              : "Le paiement en ligne ouvre bientôt. Revenez dans peu de temps pour prendre votre billet."}
        </p>
      </div>

      <TicketDialog
        key={selectedId || "aucun"}
        event={event}
        initialTypeId={selectedId}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  );
}