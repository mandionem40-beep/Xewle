import {
  CalendarClock,
  ChartColumn as BarChart3,
  Gift,
  Image as ImageIcon,
  MapPin,
  QrCode,
  ScanLine,
  UserCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: ImageIcon,
    title: "Un mini-site pour votre événement",
    text: "Photo de couverture, votre histoire, le programme de la journée et une galerie de photos.",
  },
  {
    icon: CalendarClock,
    title: "Compte à rebours & carte",
    text: "La date s'affiche en direct et le lieu s'ouvre sur une carte avec l'itinéraire.",
  },
  {
    icon: UserCheck,
    title: "RSVP sans créer de compte",
    text: "Vos invités ouvrent le lien, laissent leur nom et confirment leur présence en un clic.",
  },
  {
    icon: Gift,
    title: "Cadeaux en argent",
    text: "Un bouton « Envoyer un cadeau » par Wave ou Orange Money. Votre numéro reste privé : vous retirez l'argent depuis votre espace.",
  },
  {
    icon: QrCode,
    title: "Billets avec QR code",
    text: "Vendez vos tickets en plusieurs tarifs, chaque acheteur reçoit un billet nominatif à télécharger.",
  },
  {
    icon: ScanLine,
    title: "Contrôle à l'entrée",
    text: "Chaque agent reçoit son lien et scanne : vert, la personne entre ; rouge, elle est refusée. Vous suivez le bilan de chacun.",
  },
  {
    icon: BarChart3,
    title: "Statistiques en direct",
    text: "Consultations, présents, cadeaux ou recettes : tout est réuni dans un seul tableau de bord.",
  },
];

export default function Features() {
  return (
    <section id="fonctionnalites" className="paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:gap-14 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-gold">Tout est inclus</p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-plum sm:text-[2.6rem]">
            Un seul lien,
            <br />
            tout votre événement
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-plum/65">
            Fini les pièces jointes perdues dans les groupes WhatsApp. Une page élégante et rapide
            qui rassemble les informations, les réponses, les cadeaux et les billets.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-plum/15 bg-white/70 px-4 py-2 text-[12px] text-plum/70">
            <MapPin className="size-3.5 text-gold" /> Pensé pour les connexions mobiles
          </div>
        </div>

        <ul className="divide-y divide-plum/10 border-y border-plum/10">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="reveal group flex gap-4 py-5 sm:gap-5 sm:py-6">
              <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border border-gold/40 bg-white/60 text-plum transition group-hover:bg-plum group-hover:text-gold">
                <Icon className="size-4" />
              </span>
              <div>
                <h3 className="font-display text-xl text-plum">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-plum/60">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}