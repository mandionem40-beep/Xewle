export const EVENT_KINDS = [
  {
    value: "faire_part",
    label: "Faire-part",
    hint: "Mariage, baptême, cérémonie",
    description: "RSVP des invités et cadeaux en argent.",
  },
  {
    value: "billetterie",
    label: "Billetterie",
    hint: "Concert, match, kermesse, soirée",
    description: "Vente de tickets payants avec QR code.",
  },
  {
    value: "soutien",
    label: "Appel à soutien",
    hint: "Ndogou, conférence, école, association",
    description: "Dons en argent ou en nature, et bénévoles.",
  },
];

export const eventKindLabel = (value) =>
  EVENT_KINDS.find((kind) => kind.value === value)?.label ?? "Faire-part";

export const EVENT_TYPES = [
  { value: "mariage", label: "Mariage", kind: "faire_part" },
  { value: "bapteme", label: "Baptême", kind: "faire_part" },
  { value: "anniversaire", label: "Anniversaire", kind: "faire_part" },
  { value: "ceremonie", label: "Cérémonie", kind: "faire_part" },
  { value: "concert", label: "Concert", kind: "billetterie" },
  { value: "match", label: "Match", kind: "billetterie" },
  { value: "kermesse", label: "Kermesse d'école", kind: "billetterie" },
  { value: "soiree", label: "Soirée", kind: "billetterie" },
  { value: "association", label: "Événement d'association", kind: "billetterie" },
  { value: "coaching", label: "Coaching", kind: "billetterie" },
  { value: "entrepreneuriat", label: "Journée entrepreneuriat", kind: "billetterie" },
  { value: "ndogou", label: "Distribution de ndogou", kind: "soutien" },
  { value: "conference", label: "Conférence", kind: "soutien" },
  { value: "journee_culturelle", label: "Journée culturelle", kind: "soutien" },
  { value: "projet_ecole", label: "Projet d'école", kind: "soutien" },
  { value: "action_association", label: "Action d'association", kind: "soutien" },
  { value: "autre", label: "Autre événement", kind: "faire_part" },
];

export const typesForKind = (kind) =>
  kind === "faire_part"
    ? EVENT_TYPES.filter((type) => type.kind === "faire_part")
    : [...EVENT_TYPES.filter((type) => type.kind === kind), EVENT_TYPES[EVENT_TYPES.length - 1]];

export const eventTypeLabel = (value) =>
  EVENT_TYPES.find((type) => type.value === value)?.label ?? "Événement";

const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const MONTHS_SHORT = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];

const WEEKDAYS = [
  "dimanche",
  "lundi",
  "mardi",
  "mercredi",
  "jeudi",
  "vendredi",
  "samedi",
];

export function parseEventDate(value) {
  if (!value) return null;
  const [datePart, timePart = "00:00"] = String(value).split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return null;
  const [hour, minute] = timePart.split(":").map(Number);
  return { year, month, day, hour: hour || 0, minute: minute || 0 };
}

export function formatEventDate(value, options = {}) {
  const { withTime = true, withWeekday = true } = options;
  const parts = parseEventDate(value);
  if (!parts) return "Date à confirmer";
  const weekday = WEEKDAYS[new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay()];
  const base = `${withWeekday ? `${weekday} ` : ""}${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}`;
  if (!withTime) return base;
  const hour = String(parts.hour).padStart(2, "0");
  const minute = String(parts.minute).padStart(2, "0");
  return `${base} · ${hour}h${minute}`;
}

export function formatShortDate(value) {
  const parts = parseEventDate(value);
  if (!parts) return "—";
  return `${parts.day} ${MONTHS_SHORT[parts.month - 1]} ${parts.year}`;
}

export function formatAmount(value) {
  const amount = Math.round(Number(value) || 0);
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

export function countdownTo(value) {
  const parts = parseEventDate(value);
  if (!parts) return null;
  const target = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  const diff = target - Date.now();
  if (diff <= 0) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    done: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export const isPastDate = (value) => {
  const parts = parseEventDate(value);
  if (!parts) return false;
  return Date.UTC(parts.year, parts.month - 1, parts.day, 23, 59) < Date.now();
};

export const guestLabel = (count) => `${count} personne${count > 1 ? "s" : ""}`;

// Durée pendant laquelle une place attend son paiement en ligne.
export const SEAT_HOLD_MS = 2 * 3600 * 1000;

export const ticketQrUrl = (code, size = 320) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=0&ecc=M&color=5B1A3A&bgcolor=FFFFFF&data=${encodeURIComponent(code)}`;

export const normalizeTicketCode = (value) =>
  String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 40);