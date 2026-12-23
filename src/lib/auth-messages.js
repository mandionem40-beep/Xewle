// Le serveur de comptes répond en anglais : on affiche toujours un message français.
const KNOWN = [
  [/already (registered|exists)|already in use/i, "Un compte existe déjà avec cet e-mail. Connectez-vous."],
  [/invalid (login credentials|email or password|credentials)|incorrect password|wrong password/i, "E-mail ou mot de passe incorrect."],
  [/not (verified|confirmed)|verify your email/i, "Votre e-mail n'est pas encore confirmé. Vérifiez votre boîte de réception."],
  [/expired/i, "Ce code ou ce lien a expiré. Demandez-en un nouveau."],
  [/invalid.*(code|otp)|(code|otp).*(invalid|incorrect)/i, "Ce code ne fonctionne pas. Vérifiez-le ou demandez-en un nouveau."],
  [/different from the old/i, "Choisissez un mot de passe différent de l'ancien."],
  [/leaked|weak|easy to guess/i, "Ce mot de passe est trop facile à deviner. Choisissez-en un autre."],
  [/provider is not enabled/i, "La connexion avec Google n'est pas encore activée. Utilisez votre e-mail."],
  [/password.*(short|least|character)/i, "Ce mot de passe est trop court."],
  [/too many|rate limit/i, "Trop de tentatives. Patientez une minute puis réessayez."],
  [/failed to fetch|network|load failed/i, "Connexion internet instable. Vérifiez votre réseau puis réessayez."],
  [/phone/i, "Numéro de téléphone invalide. Vérifiez-le puis réessayez."],
];

const EMAIL_LIMIT = /email rate limit|over_email_send_rate_limit/i;
const EMAIL_CLOSED = /address.*not.*authorized|email_address_not_authorized|error sending/i;

export function authMessage(error, fallback = "Une erreur est survenue. Réessayez.") {
  const details = `${error?.code || ""} ${error?.message || ""}`;
  if (EMAIL_LIMIT.test(details)) return "Trop d'e-mails envoyés pour le moment. Réessayez dans une heure.";
  if (EMAIL_CLOSED.test(details)) return "L'e-mail n'a pas pu partir. Réessayez plus tard ou contactez Xéwlé.";
  if (error?.status === 429) return "Trop de tentatives. Patientez une minute puis réessayez.";
  const message = error?.message || "";
  return KNOWN.find(([pattern]) => pattern.test(message))?.[1] ?? fallback;
}
