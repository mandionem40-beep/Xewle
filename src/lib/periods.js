export const PERIODS = [
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: 90, label: "3 mois" },
  { days: 365, label: "1 an" },
];
export const periodText = (days) => `sur ${PERIODS.find((period) => period.days === days)?.label ?? `${days} jours`}`;
export const readPeriod = (value) => (PERIODS.some((period) => period.days === Number(value)) ? Number(value) : 30);
