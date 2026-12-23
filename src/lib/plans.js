// Modèle économique de Xéwlé : formules, prix et taux de commission.
// L'acheteur paie toujours le prix affiché ; la commission est déduite
// de chaque paiement encaissé pour l'organisateur.

export const SETTINGS_KEY = "commissions";

export const PLANS = [
  {
    id: "decouverte",
    label: "Découverte",
    priceSuffix: "gratuit, pour toujours",
    description: "Publiez votre premier événement et découvrez Xéwlé sans rien payer.",
    features: [
      "1 événement actif",
      "RSVP et livre d'or illimités",
      "Billetterie et tickets QR code",
      "Cadeaux Wave / Orange Money",
      "Statistiques de base",
      "Lien à partager sur WhatsApp",
    ],
  },
  {
    id: "pack",
    label: "Pack Événement",
    priceSuffix: "paiement unique, par événement",
    description: "Le premium pour un seul événement, sans abonnement à résilier.",
    features: [
      "Premium sur cet événement",
      "Page sans la mention Xéwlé",
      "Thèmes premium",
      "Galerie photo illimitée",
      "Rappels WhatsApp / SMS inclus",
      "Cagnotte avec objectif",
    ],
  },
  {
    id: "pro",
    label: "Pro",
    priceSuffix: "par mois, sans engagement",
    description: "Pour les organisateurs réguliers, les salles et les tournées.",
    features: [
      "Événements illimités en premium",
      "Commission minimale",
      "Statistiques avancées",
      "Support prioritaire",
      "Pages sans mention Xéwlé",
    ],
  },
];

export const DEFAULT_COMMISSIONS = {
  decouverte: { tickets: 6, gifts: 5 },
  pack: { tickets: 4, gifts: 3 },
  pro: { tickets: 3, gifts: 2 },
};

export const DEFAULT_PRICING = {
  commissions: DEFAULT_COMMISSIONS,
  pack_price: 5000,
  pro_price: 7500,
};

const toRate = (value, fallback) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(30, Math.max(0, Math.round(number * 100) / 100));
};

const toPrice = (value, fallback) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return fallback;
  return Math.round(number);
};

export function normalizePricing(record) {
  const source = record?.commissions ?? {};
  const commissions = {};
  Object.keys(DEFAULT_COMMISSIONS).forEach((plan) => {
    commissions[plan] = {
      tickets: toRate(source?.[plan]?.tickets, DEFAULT_COMMISSIONS[plan].tickets),
      gifts: toRate(source?.[plan]?.gifts, DEFAULT_COMMISSIONS[plan].gifts),
    };
  });
  return {
    commissions,
    pack_price: toPrice(record?.pack_price, DEFAULT_PRICING.pack_price),
    pro_price: toPrice(record?.pro_price, DEFAULT_PRICING.pro_price),
    // Numéros de Xéwlé qui reçoivent tous les paiements : Wave, puis Orange Money.
    payment_number: String(record?.payment_number || "").trim().slice(0, 40),
    orange_number: String(record?.orange_number || "").trim().slice(0, 40),
  };
}

export async function loadPricing(b) {
  const result = await b.entities.PlatformSetting.filter({ key: SETTINGS_KEY }, { limit: 1 });
  const rows = Array.isArray(result) ? result : result?.items ?? [];
  return normalizePricing(rows[0]);
}

// La formule qui compte est celle activée par la plateforme après paiement, jamais celle choisie dans le formulaire.
export function activePlan(activations, eventId) {
  const active = (activations ?? []).filter((item) => item.status === "active");
  const now = new Date().toISOString();
  if (active.some((item) => item.plan === "pro" && item.expires_at > now)) return "pro";
  if (active.some((item) => item.plan === "pack" && item.event_id === eventId)) return "pack";
  return "decouverte";
}

export const planLabel = (id) =>
  PLANS.find((plan) => plan.id === id)?.label ?? PLANS[0].label;

export const planPrice = (pricing, id) =>
  id === "pack"
    ? pricing?.pack_price ?? DEFAULT_PRICING.pack_price
    : id === "pro"
      ? pricing?.pro_price ?? DEFAULT_PRICING.pro_price
      : 0;

export function planRates(pricing, planId) {
  const key = DEFAULT_COMMISSIONS[planId] ? planId : "decouverte";
  return pricing?.commissions?.[key] ?? DEFAULT_COMMISSIONS[key];
}