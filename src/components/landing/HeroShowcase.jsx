import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import GoldFrame from "@/components/landing/GoldFrame";
import HeroCountdown from "@/components/landing/HeroCountdown";
import { HERO_SLIDES } from "@/lib/examples";
import { themeStyle } from "@/lib/themes";

const DELAY = 4800;

// Aperçu de vraies pages d'exemple, qui se relaient avec leurs propres couleurs.
export default function HeroShowcase() {
  const [active, setActive] = useState(0);
  // La première photo suffit au chargement ; les suivantes arrivent juste avant leur tour.
  const [ready, setReady] = useState(1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setReady(2);
    const timer = setInterval(() => {
      if (!document.hidden) setActive((index) => (index + 1) % HERO_SLIDES.length);
    }, DELAY);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (active) setReady((count) => Math.max(count, active + 2));
  }, [active]);

  const slide = HERO_SLIDES[active];

  return (
    <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-[24rem]">
      <div className="hero-tilt absolute -inset-4 rounded-[2.2rem] border border-gold/40" />
      <Link
        to="/e/$slug"
        params={{ slug: slide.slug }}
        aria-label={`Voir la page ${slide.names}`}
        style={themeStyle(slide.theme)}
        className="hero-card relative block overflow-hidden rounded-[1.8rem] bg-white shadow-[0_40px_90px_-40px_rgba(91,26,58,0.55)]"
      >
        <div className="relative h-[21rem] bg-plum-deep">
          {HERO_SLIDES.slice(0, ready).map((item, index) => (
            <img
              key={item.slug}
              src={item.image}
              alt={index === active ? item.alt : ""}
              width="700"
              height="670"
              fetchPriority={index ? "low" : "high"}
              style={{ objectPosition: item.position }}
              className={`hero-slide absolute inset-0 size-full object-cover ${index === active ? "is-active" : ""}`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-plum-deep/80 via-transparent to-transparent" />
          <GoldFrame />
          <p key={slide.slug} className="animate-fade-up absolute inset-x-0 bottom-7 text-center text-[10px] uppercase tracking-[0.32em] text-gold-soft">
            {slide.eyebrow}
          </p>
        </div>
        <div key={slide.slug} className="animate-fade-up px-6 pb-5 pt-5 text-center">
          <h2 className="truncate font-display text-2xl text-plum">{slide.names}</h2>
          <div className="gold-rule mx-auto mt-3 h-px w-16" />
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-plum/70">
            <Calendar className="size-3.5 text-gold" /> {slide.dateLabel}
          </p>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-[12px] text-plum/70">
            <MapPin className="size-3.5 text-gold" /> {slide.place}
          </p>
          <HeroCountdown date={slide.date} />
          <span className="btn-plum mt-4 inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[12.5px] font-medium text-ivory">
            Voir la page
            <ArrowUpRight className="size-3.5 text-gold-soft" />
          </span>
        </div>
      </Link>

      <p key={`${slide.slug}-note`} className="hero-note glass absolute -left-2 top-52 rounded-2xl px-4 py-2.5 font-display text-[15px] text-plum sm:-left-6">
        {slide.note}
      </p>

      <div className="mt-6 flex justify-center">
        {HERO_SLIDES.map((item, index) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Afficher ${item.names}`}
            aria-current={index === active}
            className="grid h-8 place-items-center px-1"
          >
            <span className={`block h-1.5 rounded-full transition-all duration-500 ${index === active ? "w-7 bg-plum" : "w-1.5 bg-plum/25"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
