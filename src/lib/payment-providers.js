// Agrégateurs branchés : un seul est actif à la fois et reçoit tous les paiements en ligne.
export const PAYMENT_PROVIDERS = [
  {
    id: "paydunya",
    label: "PayDunya",
    text: "Wave, Orange Money, Free Money et cartes. Chaque paiement est revérifié auprès de PayDunya.",
    keysHint: "PayDunya > Intégrez notre API > votre application",
    fields: [
      { name: "master_key", label: "Clé principale (Master Key)" },
      { name: "secret_key", label: "Clé privée (Private Key)" },
      { name: "api_token", label: "Token" },
    ],
  },
  {
    id: "paytech",
    label: "PayTech",
    text: "Wave, Orange Money et cartes. Attention : même en test, PayTech débite un petit montant réel.",
    keysHint: "PayTech > Paramètres > API",
    fields: [
      { name: "master_key", label: "API_KEY" },
      { name: "secret_key", label: "API_SECRET" },
    ],
  },
];

const METHOD_LABELS = { wave: "Wave", orange_money: "Orange Money" };
export const providerLabel = (value) =>
  PAYMENT_PROVIDERS.find((provider) => provider.id === value)?.label ?? METHOD_LABELS[value] ?? value;

export const WITHDRAWAL_METHODS = [
  { value: "wave", label: "Wave" },
  { value: "orange_money", label: "Orange Money" },
];

export const WITHDRAWAL_STATUS = {
  en_attente: { label: "En attente", className: "bg-amber-50 text-amber-700" },
  traite: { label: "Envoyé", className: "bg-emerald-50 text-emerald-700" },
  refuse: { label: "Refusé", className: "bg-rose-50 text-rose-700" },
};