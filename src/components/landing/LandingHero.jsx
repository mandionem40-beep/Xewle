import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
import HeroCountdown from "@/components/landing/HeroCountdown";
import InstallButton from "@/components/pwa/InstallButton";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1695281536457-01f9a07c575b?auto=format&fit=crop&w=900&q=78";

export default function LandingHero() {
  return (
    <section className="paper grain grain-soft relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-0 size-80 rounded-full bg-gold/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 size-72 rounded-full bg-plum/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-9 sm:gap-16 sm:pb-20 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-20">
        <div className="animate-fade-up">
          <p className="eyebrow text-plum/45">Faire-part, billets &amp; soutien · Afrique</p>
          <h1 className="mt-5 font-display text-[2.7rem] leading-[1.04] tracking-tight text-plum sm:text-6xl">
            Vos événements méritent une page{" "}
            <em className="italic text-gold">inoubliable</em>.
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
              href="/e/awa-et-kofi"
              className="inline-flex h-12 items-center justify-center rounded-full border border-plum/25 px-7 text-sm text-plum btn-glass"
            >
              Voir un exemple
            </a>
          </div>

          <InstallButton
            label="Installer l'app sur mon téléphone"
            className="mt-5 inline-flex h-11 items-center gap-2 text-[13px] font-medium text-plum underline decoration-gold decoration-2 underline-offset-4"
          />

          <p className="mt-4 text-xs text-plum/60">
            Faire-part ou billetterie · Billets avec QR code · Prêt en 5 minutes
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-[24rem]">
          <div className="absolute -inset-4 rotate-3 rounded-[2.2rem] border border-gold/40" />
          <div className="relative -rotate-2 overflow-hidden rounded-[1.8rem] bg-white shadow-[0_40px_90px_-40px_rgba(91,26,58,0.55)]">
            <div className="relative h-56">
              <img src={HERO_IMAGE} alt="Mariage" width="900" height="600" fetchPriority="high" className="size-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-plum-deep/85 via-plum/20 to-transparent" />
              <p className="absolute bottom-4 left-0 right-0 text-center text-[10px] uppercase tracking-[0.35em] text-gold">
                Vous êtes invités
              </p>
            </div>
            <div className="px-6 py-6 text-center">
              <h2 className="font-display text-2xl text-plum">Awa &amp; Kofi</h2>
              <div className="gold-rule mx-auto mt-3 h-px w-16" />
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-plum/60">
                <Calendar className="size-3.5 text-gold" /> Dimanche 14 février 2027
              </p>
              <p className="mt-1 flex items-center justify-center gap-1.5 text-[12px] text-plum/60">
                <MapPin className="size-3.5 text-gold" /> Abidjan, Côte d'Ivoire
              </p>
              <HeroCountdown date="2027-02-14T16:00" />
            </div>
          </div>

          <div
            className="animate-float absolute glass -left-3 bottom-10 rounded-2xl px-4 sm:-left-6 py-3"
            style={{ animationDelay: "0.6s" }}
          >
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-plum/40">
              <Users className="size-3 text-gold" /> RSVP
            </p>
            <p className="mt-1 font-display text-lg text-plum">24 présents</p>
          </div>

          <div className="animate-float absolute btn-gold -right-2 top-6 rounded-full bg-gold sm:-right-4 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-plum-deep shadow-lg">
            Cadeau reçu
          </div>
        </div>
      </div>
    </section>
  );
}