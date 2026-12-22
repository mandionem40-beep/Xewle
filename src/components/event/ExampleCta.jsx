import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import Logo from "@/components/brand/Logo";

const PITCH = {
  faire_part: {
    title: "Et si c'était votre jour ?",
    points: ["Vos photos et vos couleurs", "Les réponses de vos invités en direct", "Un seul lien à envoyer sur WhatsApp"],
    action: "Créer mon faire-part",
  },
  billetterie: {
    title: "Votre événement, à guichet ouvert",
    points: ["Plusieurs tarifs et codes promo", "Un QR code unique par billet", "Le contrôle à l'entrée avec votre téléphone"],
    action: "Créer ma billetterie",
  },
  soutien: {
    title: "Votre cause mérite d'être entendue",
    points: ["Un objectif visible par tous", "Dons en argent ou en nature", "Des bénévoles qui s'inscrivent en ligne"],
    action: "Lancer mon appel",
  },
};

export const examplePitch = (kind) => PITCH[kind] ?? PITCH.faire_part;

export default function ExampleCta({ kind }) {
  const pitch = examplePitch(kind);
  return (
    <section className="plum-gradient grain px-5 pb-32 pt-16 text-center text-ivory sm:py-20">
      <div className="reveal mx-auto max-w-md">
        <Logo className="mx-auto size-24 rounded-[1.6rem] shadow-[0_24px_50px_-18px_rgba(0,0,0,0.7)]" />
        <h2 className="mt-7 font-display text-3xl leading-tight sm:text-4xl">{pitch.title}</h2>
        <ul className="mx-auto mt-6 w-fit space-y-2.5 text-left text-[14px] text-ivory/85">
          {pitch.points.map((point) => (
            <li key={point} className="flex items-center gap-2.5">
              <Check className="size-4 shrink-0 text-gold" /> {point}
            </li>
          ))}
        </ul>
        <Link
          to="/evenements/nouveau"
          className="btn-gold mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-gold px-8 text-[15px] font-medium text-plum-deep"
        >
          {pitch.action} <ArrowRight className="size-4" />
        </Link>
        <p className="mt-3 text-[13px] text-ivory/70">Gratuit pour commencer</p>
        <p className="mt-8 text-[11px] leading-relaxed text-ivory/55">
          Page d'exemple : les personnes, partenaires et messages sont fictifs. Photos d'illustration : Unsplash.
        </p>
      </div>
    </section>
  );
}
