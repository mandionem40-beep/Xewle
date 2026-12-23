// Le griot et son sabar : celui qui portait les annonces de village en village.
// La version simplifiée (/icons/mark.svg) ne sert que pour l'onglet du navigateur.
export default function Logo({ className = "size-10", title = "Xéwlé" }) {
  return (
    <img src="/icons/logo.svg" alt={title} width="64" height="64" className={`object-contain ${className}`} />
  );
}
