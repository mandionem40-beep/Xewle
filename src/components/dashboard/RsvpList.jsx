import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { formatShortDate, guestLabel } from "@/lib/event-utils";

const FILTERS = [
  { value: "all", label: "Tous" },
  { value: "present", label: "Présents" },
  { value: "absent", label: "Absents" },
  { value: "en_attente", label: "Peut-être" },
];

const STATUS_STYLES = {
  present: { label: "Présent", className: "bg-green-50 text-green-700" },
  absent: { label: "Absent", className: "bg-red-50 text-red-600" },
  en_attente: { label: "Peut-être", className: "bg-amber-50 text-amber-700" },
};

export default function RsvpList({ rsvps }) {
  const [filter, setFilter] = useState("all");
  const visible = rsvps.filter((item) => (filter === "all" ? true : item.status === filter));

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl text-plum">Réponses</h2>
        <div className="flex gap-1 rounded-full bg-ivory/70 p-1">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-3 py-1.5 text-[11px] transition ${
                filter === item.value ? "bg-plum text-ivory" : "text-plum/55 hover:text-plum"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length ? (
        <ul className="mt-4 divide-y divide-plum/10">
          {visible.map((rsvp) => {
            const initials = `${rsvp.first_name?.[0] ?? ""}${rsvp.last_name?.[0] ?? ""}`.toUpperCase();
            return (
              <li key={rsvp.id} className="flex gap-3 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-plum/5 text-[11px] font-medium text-plum">
                  {initials || "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13px] font-medium text-plum">
                      {rsvp.first_name} {rsvp.last_name}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] ${
                        (STATUS_STYLES[rsvp.status] ?? STATUS_STYLES.en_attente).className
                      }`}
                    >
                      {(STATUS_STYLES[rsvp.status] ?? STATUS_STYLES.en_attente).label}
                    </span>
                    {rsvp.status === "present" && rsvp.guests > 1 ? (
                      <span className="text-[11px] text-plum/45">{guestLabel(rsvp.guests)}</span>
                    ) : null}
                  </div>
                  {rsvp.message ? (
                    <p className="mt-1 flex items-start gap-1.5 text-[12px] leading-relaxed text-plum/55">
                      <MessageSquare className="mt-0.5 size-3 shrink-0 text-gold" />
                      {rsvp.message}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 text-[11px] text-plum/35">
                  {formatShortDate(rsvp.created_date?.slice(0, 10))}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-6 pb-4 text-center text-[12px] text-plum/45">
          Aucune réponse pour le moment. Partagez votre lien pour commencer.
        </p>
      )}
    </div>
  );
}