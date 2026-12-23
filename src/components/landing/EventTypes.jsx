import Marquee from "@/components/landing/Marquee";
import { Cake, Church, Gem, GraduationCap, Heart, Mic, PartyPopper, Trophy, Briefcase, BookOpen, HandHeart, MoonStar, School } from "lucide-react";

const FAIRE_PART = [
  { icon: Heart, label: "Mariages", text: "Célébrez votre union avec un faire-part à la hauteur du moment." },
  { icon: Church, label: "Baptêmes", text: "Présentez votre enfant et partagez ce jour de grâce." },
  { icon: Cake, label: "Anniversaires", text: "Invitez vos proches à une fête dont ils se souviendront." },
  { icon: Gem, label: "Cérémonies", text: "Dot, fiançailles, hommages : chaque tradition a sa page." },
];

const BILLETTERIE = [
  { icon: Mic, label: "Concerts", text: "Artistes émergents et scènes locales : vendez vos entrées en ligne." },
  { icon: Trophy, label: "Matchs", text: "Tournois de quartier ou rencontres officielles, billet à l'appui." },
  { icon: GraduationCap, label: "Kermesses d'école", text: "Fêtes scolaires et spectacles : plusieurs tarifs, un seul lien." },
  { icon: Briefcase, label: "Entrepreneuriat & coaching", text: "Journées pro, ateliers et séminaires avec inscription payante." },
];

const SOUTIEN = [
  { icon: MoonStar, label: "Distribution de ndogou", text: "Pendant le Ramadan, réunissez dattes, pain, eau et bénévoles sur une seule page." },
  { icon: BookOpen, label: "Conférences", text: "Annoncez la date et demandez le soutien de votre communauté." },
  { icon: School, label: "Écoles", text: "Journée culturelle, matériel ou travaux : parents et anciens participent." },
  { icon: HandHeart, label: "Associations", text: "Montrez l'objectif, les besoins et ce qui a déjà été réuni." },
];

function Group({ eyebrow, title, items, reverse }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <p className="eyebrow text-gold">{eyebrow}</p>
        <span className="h-px flex-1 bg-plum/10" />
        <p className="text-[11px] text-plum/45">{title}</p>
      </div>
      <div className="-mx-5 mt-5">
        <Marquee
          items={items}
          label={eyebrow}
          speed={26}
          reverse={reverse}
          itemClassName="w-64"
          renderItem={({ icon: Icon, label, text }) => (
          <div
            className="surface-card group h-full rounded-3xl p-6 transition hover:-translate-y-1 hover:border-gold/50 hover:bg-white hover:shadow-[0_24px_50px_-30px_rgba(91,26,58,0.4)]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-plum/5 text-plum transition group-hover:bg-gold/20 group-hover:text-plum">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-5 font-display text-xl text-plum">{label}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-plum/60">{text}</p>
          </div>
          )}
        />
      </div>
    </div>
  );
}

export default function EventTypes() {
  return (
    <section id="evenements" className="overflow-hidden border-y border-plum/10 bg-white/60">
      <div className="mx-auto max-w-6xl space-y-14 px-5 py-14 sm:py-20">
        <div className="max-w-xl">
          <p className="eyebrow text-gold">Pour chaque occasion</p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-plum sm:text-4xl">
            Une page à votre image,
            <br />
            de la fête à la solidarité
          </h2>
          <p className="mt-4 flex items-center gap-2 text-[13px] text-plum/55">
            <PartyPopper className="size-4 text-gold" />
            Trois usages : invitation, billetterie ou appel à soutien.
          </p>
        </div>

        <Group eyebrow="Faire-part" title="RSVP & cadeaux" items={FAIRE_PART} />
        <Group eyebrow="Billetterie" title="Tickets & QR code" items={BILLETTERIE} reverse />
        <Group eyebrow="Appel à soutien" title="Dons & bénévoles" items={SOUTIEN} />
      </div>
    </section>
  );
}