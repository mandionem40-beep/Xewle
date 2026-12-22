import { useMemo, useState } from "react";
import { Check, Copy, MessageCircle, Send } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { waLink } from "@/lib/whatsapp";
import { formatEventDate } from "@/lib/event-utils";

const MODES = [
  { value: "reminder", label: "Rappel avant l'événement" },
  { value: "thanks", label: "Remerciements" },
];


export default function GuestMessages({ event, rsvps }) {
  const [mode, setMode] = useState("reminder");
  const [copied, setCopied] = useState(false);

  const url = useMemo(
    () => (typeof window === "undefined" ? "" : `${window.location.origin}/e/${event.slug}`),
    [event.slug],
  );

  const text =
    mode === "reminder"
      ? `Rappel : ${event.names}, ${formatEventDate(event.event_date)}${
          event.venue_name ? ` — ${event.venue_name}` : ""
        }. Merci de confirmer votre présence : ${url}`
      : event.kind === "soutien"
        ? `Merci pour votre soutien à « ${event.names} ». Grâce à vous, cette action a eu lieu. Laissez un mot à l'équipe : ${url}`
      : `Merci d'avoir célébré ${event.names} avec nous ! Votre présence a rendu ce jour inoubliable. Laissez un mot dans le livre d'or : ${url}`;

  const guests = (rsvps ?? []).filter((item) => item.phone && item.phone.trim());

  const copy = async () => {
    if (!(await copyText(text, "Message copié"))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-plum">Messages aux invités</h2>
        <Send className="size-4 shrink-0 text-gold" />
      </div>

      <div className="mt-3 flex flex-wrap gap-1 rounded-full bg-ivory/70 p-1">
        {MODES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setMode(item.value)}
            className={`rounded-full px-3 py-1.5 text-[11px] transition ${
              mode === item.value ? "bg-plum text-ivory" : "text-plum/55 hover:text-plum"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-3 rounded-xl border border-plum/10 bg-ivory/50 px-3 py-2.5 text-[12px] leading-relaxed text-plum/65">
        {text}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-9 items-center rounded-full border border-plum/15 px-3.5 text-[12px] text-plum btn-glass"
        >
          {copied ? (
            <Check className="mr-1.5 size-3.5 text-green-600" />
          ) : (
            <Copy className="mr-1.5 size-3.5" />
          )}
          {copied ? "Copié" : "Copier"}
        </button>
        <a
          href={waLink(text)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center rounded-full bg-plum px-3.5 text-[12px] font-medium text-ivory btn-plum"
        >
          <MessageCircle className="mr-1.5 size-3.5" />
          Partager sur WhatsApp
        </a>
      </div>

      {guests.length ? (
        <div className="mt-4 border-t border-plum/10 pt-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-plum/40">
            Envoyer individuellement ({guests.length})
          </p>
          <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {guests.map((guest) => (
              <li
                key={guest.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-ivory/40 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-plum">
                    {guest.first_name} {guest.last_name}
                  </p>
                  <p className="text-[10px] text-plum/40">{guest.phone}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <a
                    href={waLink(text, guest.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="grid size-7 place-items-center rounded-full border border-plum/15 text-plum/60 transition hover:border-plum/40 hover:text-plum"
                    title="WhatsApp"
                  >
                    <MessageCircle className="size-3.5" />
                  </a>
                  <a
                    href={`sms:${guest.phone.replace(/\s/g, "")}?body=${encodeURIComponent(text)}`}
                    className="grid size-7 place-items-center rounded-full border border-plum/15 text-plum/60 transition hover:border-plum/40 hover:text-plum"
                    title="SMS"
                  >
                    <Send className="size-3.5" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 border-t border-plum/10 pt-3 text-[11px] leading-relaxed text-plum/45">
          Ajoutez un numéro WhatsApp aux réponses de vos invités pour leur envoyer le message
          individuellement.
        </p>
      )}
    </div>
  );
}