// Catalogue des fournisseurs de paiement configurables par le propriétaire de la plateforme.
export const PAYMENT_PROVIDERS = [
  {
    id: "wave",
    label: "Wave",
    text: "Portefeuille mobile le plus utilisé au Sénégal. Encaissement cadeaux et tickets.",
  },
  {
    id: "orange_money",
    label: "Orange Money",
    text: "Paiement mobile Orange, très répandu en Afrique de l'Ouest.",
  },
  {
    id: "paytech",
    label: "PayTech",
    text: "Agrégateur sénégalais : cartes bancaires et portefeuilles mobiles.",
  },
  {
    id: "paydunya",
    label: "PayDunya",
    text: "Agrégateur multi-pays (Wave, Orange Money, Free Money, cartes).",
  },
  {
    id: "saspay",
    label: "SasPay",
    text: "Passerelle de paiement pour les entreprises et associations locales.",
  },
];

export const providerLabel = (value) =>
  PAYMENT_PROVIDERS.find((provider) => provider.id === value)?.label ?? value;

export const WITHDRAWAL_METHODS = [
  { value: "wave", label: "Wave" },
  { value: "orange_money", label: "Orange Money" },
];

export const WITHDRAWAL_STATUS = {
  en_attente: { label: "En attente", className: "bg-amber-50 text-amber-700" },
  traite: { label: "Envoyé", className: "bg-emerald-50 text-emerald-700" },
  refuse: { label: "Refusé", className: "bg-rose-50 text-rose-700" },
};