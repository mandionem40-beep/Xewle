import { UserCheck } from "lucide-react";
import { formatShortDate, guestLabel } from "@/lib/event-utils";

export default function PresencePanel({ rsvps, events }) {
  const titles = {};
  (events ?? []).forEach((event) => {
    titles[event.id] = event.names || event.title || "Événement";
  });

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-plum">Ont confirmé leur présence</h2>
        <span className="grid size-8 place-items-center rounded-full bg-gold/15 text-plum">
          <UserCheck className="size-4" />
        </span>
      </div>

      {rsvps?.length ? (
        <ul className="mt-4 max-h-80 divide-y divide-plum/10 overflow-y-auto pr-1">
          {rsvps.map((rsvp) => {
            const initials = `${rsvp.first_name?.[0] ?? ""}${rsvp.last_name?.[0] ?? ""}`.toUpperCase();
            return (
              <li key={rsvp.id} className="flex items-center gap-3 py-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-plum/5 text-[11px] font-medium text-plum">
                  {initials || "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-plum">
                    {rsvp.first_name} {rsvp.last_name}
                  </p>
                  <p className="truncate text-[11px] text-plum/45">
                    {titles[rsvp.event_id] ?? "Événement"} · {guestLabel(rsvp.guests)}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-plum/35">
                  {formatShortDate(rsvp.created_date?.slice(0, 10))}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 text-[12px] leading-relaxed text-plum/45">
          Aucune confirmation pour le moment. Partagez le lien de votre événement pour recevoir vos
          premières réponses.
        </p>
      )}
    </div>
  );
}