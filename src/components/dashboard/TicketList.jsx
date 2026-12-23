import { Link } from "@tanstack/react-router";
import { MessageCircle, Ticket } from "lucide-react";
import { formatAmount } from "@/lib/event-utils";
import { waLink } from "@/lib/whatsapp";

const METHOD_LABELS = { en_ligne: "En ligne", wave: "Wave", orange_money: "Orange Money" };

const STATUS = {
  en_attente: { label: "Paiement non terminé", className: "bg-amber-500/15 text-amber-800" },
  valide: { label: "Payé", className: "bg-emerald-500/10 text-emerald-700" },
  utilise: { label: "Entré", className: "bg-plum/10 text-plum/60" },
  annule: { label: "Annulé", className: "bg-rose-500/10 text-rose-700" },
};

const ticketMessage = (ticket) =>
  `Bonjour ${ticket.buyer_first_name}, votre paiement est confirmé. Voici votre billet : ${window.location.origin}/ticket/${ticket.code}`;

export default function TicketList({ tickets }) {
  // Les paiements abandonnés passent en dernier.
  const sorted = [...tickets].sort(
    (first, second) => (first.status === "en_attente") - (second.status === "en_attente"),
  );

  return (
    <section className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg text-plum">Billets</h2>
        <Link
          to="/verifier"
          className="btn-glass inline-flex h-10 items-center gap-1.5 rounded-full border border-plum/15 px-3.5 text-[12px] text-plum"
        >
          <Ticket className="size-3.5 text-gold" />
          Scanner
        </Link>
      </div>

      {sorted.length === 0 ? (
        <p className="mt-4 text-[13px] text-plum/60">Aucun billet pour le moment.</p>
      ) : (
        <ul className="mt-3 divide-y divide-plum/10">
          {sorted.map((ticket) => {
            const status = STATUS[ticket.status] ?? STATUS.en_attente;
            return (
              <li key={ticket.id} className="py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] text-plum">
                      {ticket.buyer_first_name} {ticket.buyer_last_name}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-plum/60">
                      {ticket.ticket_type_name} · {METHOD_LABELS[ticket.method] ?? "—"}
                    </p>
                    <p className="mt-0.5 text-[12px] text-plum/60">Réf. {ticket.reference}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[13px] text-plum">{formatAmount(ticket.price)}</p>
                    <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] ${status.className}`}>
                      {status.label}
                    </span>
                  </div>
                </div>

                {ticket.status === "valide" && ticket.phone ? (
                  <a
                    href={waLink(ticketMessage(ticket), ticket.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex h-10 items-center gap-1.5 text-[12px] font-medium text-plum underline decoration-gold underline-offset-4"
                  >
                    <MessageCircle className="size-4" /> Envoyer le billet sur WhatsApp
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
