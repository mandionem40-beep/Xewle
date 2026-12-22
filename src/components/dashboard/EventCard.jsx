import { Link } from "@tanstack/react-router";
import { Eye, Gift, Ticket, Users } from "lucide-react";
import { Image } from "@/components/ui/image";
import { eventKindLabel, eventTypeLabel, formatAmount, formatShortDate } from "@/lib/event-utils";

export default function EventCard({ event }) {
  const stats = event.stats ?? { visits: 0, present: 0, absent: 0, guests: 0, gifts: 0 };
  const isTicketing = event.kind === "billetterie";

  return (
    <Link
      to="/evenements/$eventId"
      params={{ eventId: event.id }}
      className="group overflow-hidden surface-card rounded-3xl transition hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_30px_60px_-40px_rgba(91,26,58,0.55)]"
    >
      <div className="relative h-36">
        {event.cover_image ? (
          <Image
            src={event.cover_image}
            alt={event.names}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="plum-gradient h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-plum-deep/80 to-transparent" />
        <p className="absolute bottom-3 left-4 right-4 font-display text-xl text-ivory">
          {event.names}
        </p>
        <span className="absolute right-3 top-3 rounded-full bg-ivory/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-plum">
          {eventTypeLabel(event.event_type)}
        </span>
      </div>

      <div className="p-4">
        <p className="text-[12px] uppercase tracking-[0.14em] text-plum/45">
          {eventKindLabel(event.kind)} · {formatShortDate(event.event_date)}
        </p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-plum/65">
          <span className="flex items-center gap-1.5">
            <Eye className="size-3.5 text-gold" /> {stats.visits}
          </span>
          {isTicketing ? (
            <>
              <span className="flex items-center gap-1.5">
                <Ticket className="size-3.5 text-gold" /> {stats.tickets ?? 0} billet
                {(stats.tickets ?? 0) > 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <Gift className="size-3.5 text-gold" /> {formatAmount(stats.revenue ?? 0)}
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5 text-gold" /> {stats.present} présent
                {stats.present > 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <Gift className="size-3.5 text-gold" /> {formatAmount(stats.gifts)}
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}