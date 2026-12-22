import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MoonStar } from "lucide-react";
import { Image } from "@/components/ui/image";
import { EXAMPLES } from "@/lib/examples";

export default function Examples() {
  return (
    <section id="exemples" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-14 sm:py-20">
      <div className="max-w-xl">
        <p className="eyebrow text-gold">Pages d'exemple</p>
        <h2 className="mt-3 font-display text-3xl leading-tight text-plum sm:text-4xl">
          Voyez la page de votre événement
          <br />
          avant même de la créer
        </h2>
        <p className="mt-4 text-[13px] leading-relaxed text-plum/55">
          Choisissez une occasion : chaque exemple est une vraie page Xewlé, prête à être visitée.
        </p>
      </div>

      <div className="snap-row mt-8 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
        {EXAMPLES.map((example) => (
          <Link
            key={example.slug}
            to="/e/$slug"
            params={{ slug: example.slug }}
            className="group overflow-hidden surface-card rounded-3xl transition hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_30px_60px_-35px_rgba(91,26,58,0.45)]"
          >
            <div className="relative h-44 overflow-hidden">
              {example.image ? (
                <Image
                  src={example.image}
                  alt={example.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_50%_35%,#2a5677,#12304a_60%,#0b1f31)]">
                  <MoonStar className="size-16 text-gold" strokeWidth={1.2} />
                </div>
              )}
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
              <ArrowUpRight className="mt-1 size-4 shrink-0 text-plum/35 transition group-hover:text-gold" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}