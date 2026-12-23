import { ArrowRight } from "lucide-react";
import HeroShowcase from "@/components/landing/HeroShowcase";
import QuickAccess from "@/components/landing/QuickAccess";
import InstallButton from "@/components/pwa/InstallButton";

export default function LandingHero() {
  return (
    <section className="paper grain grain-soft relative overflow-hidden">
      <div className="orb-drift pointer-events-none absolute -left-32 top-0 size-80 rounded-full bg-gold/25 blur-3xl" />
      <div className="orb-drift orb-late pointer-events-none absolute -right-24 bottom-0 size-72 rounded-full bg-plum/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-9 sm:gap-16 sm:pb-20 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-20">
        <div className="animate-fade-up">
          <p className="eyebrow text-plum/45">Faire-part, billets &amp; soutien · Afrique</p>
          <h1 className="mt-5 font-display text-[2.7rem] leading-[1.04] tracking-tight text-plum sm:text-6xl">
            Vos événements méritent une page{" "}
            <em className="gold-shimmer italic">inoubliable</em>.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-plum/70">
            Le faire-part de votre mariage ou de votre baptême, ou la billetterie de votre concert,
            match ou kermesse, ou l'appel à soutien de votre association : une seule page à partager sur WhatsApp, avec les réponses, les
            cadeaux et les ventes en temps réel.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center rounded-full bg-plum px-7 text-sm font-medium text-ivory btn-plum"
            >
              Créer mon événement
              <ArrowRight className="ml-2 size-4" />
            </a>
            <a
              href="#exemples"
              className="inline-flex h-12 items-center justify-center rounded-full border border-plum/25 px-7 text-sm text-plum btn-glass"
            >
              Voir les exemples
            </a>
          </div>

          <QuickAccess />

          <InstallButton
            label="Installer l'app sur mon téléphone"
            className="mt-5 inline-flex h-11 items-center gap-2 text-[13px] font-medium text-plum underline decoration-gold decoration-2 underline-offset-4"
          />

          <p className="mt-4 text-xs text-plum/60">
            Faire-part ou billetterie · Billets avec QR code · Prêt en 5 minutes
          </p>
        </div>

        <HeroShowcase />
      </div>
    </section>
  );
}