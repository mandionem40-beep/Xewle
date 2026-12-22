// WhatsApp exige l'indicatif : un numéro sénégalais à 9 chiffres reçoit 221.
const waDigits = (phone) => {
  const digits = String(phone || "").replace(/\D/g, "").replace(/^00/, "");
  return /^7\d{8}$/.test(digits) ? `221${digits}` : digits;
};

export const waLink = (text, phone) =>
  `https://wa.me/${waDigits(phone)}?text=${encodeURIComponent(text)}`;
