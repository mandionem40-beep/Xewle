import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import Marquee from "@/components/landing/Marquee";
import { EXAMPLES } from "@/lib/examples";

export default function Examples() {
  return (
    <section id="exemples" className="scroll-mt-16 overflow-hidden py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <p className="eyebrow text-gold">Pages d'exemple</p>
        <h2 className="mt-3 font-display text-3xl leading-tight text-plum sm:text-4xl">
          Voyez la page de votre événement
          <br />
          avant même de la créer
        </h2>
        <p className="mt-4 text-[13px] leading-relaxed text-plum/55">
          Choisissez une occasion : chaque exemple est une vraie page Xéwlé, prête à être visitée.
        </p>
      </div>

      <div className="mt-8 sm:mt-10">
        <Marquee
          items={EXAMPLES}
          label="Pages d'exemple"
          speed={42}
          itemClassName="w-[17rem] sm:w-80"
          renderItem={(example, copy) => (
          <Link
            tabIndex={copy ? -1 : undefined}
            to="/e/$slug"
            params={{ slug: example.slug }}
            className="group block h-full overflow-hidden surface-card rounded-3xl transition hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_30px_60px_-35px_rgba(91,26,58,0.45)]"
          >
            <div className="relative h-56 overflow-hidden">
              <Image
                  src={example.image}
                  alt={example.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              <span className="absolute left-3 top-3 rounded-full bg-plum/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-ivory backdrop-blur">
                {example.kind}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3 p-5">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.18em] text-gold">{example.label}</p>
                <h3 className="mt-1.5 truncate font-display text-lg text-plum">{example.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-plum/55">
                  {example.text}
                </p>
              </div>
              <span className="btn-plum inline-flex h-9 shrink-0 items-center gap-1 self-end rounded-full pl-3.5 pr-2.5 text-[12px] font-medium text-ivory">
                Voir
                <ArrowUpRight className="size-3.5 text-gold-soft transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
          )}
        />
      </div>
    </section>
  );
}
