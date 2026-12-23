import { ArrowRight } from "lucide-react";

export default function CtaBand() {
  return (
    <section className="plum-gradient grain relative overflow-hidden">
      <div className="orb-drift pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-gold/15 blur-3xl" />
      <div className="reveal relative mx-auto max-w-3xl px-5 py-16 text-center sm:py-20">
        <div className="gold-rule mx-auto h-px w-24" />
        <h2 className="mt-7 font-display text-3xl leading-tight text-ivory sm:text-[2.7rem]">
          Votre événement commence ici
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-ivory/60">
          Mariages et baptêmes comme concerts, matchs et kermesses : créez votre page, partagez le
          lien et suivez vos invités ou vos ventes en moins de cinq minutes.
        </p>
        <a
          href="/dashboard"
          className="mt-9 inline-flex h-12 items-center rounded-full bg-gold px-8 text-sm font-medium text-plum-deep btn-gold"
        >
          Créer mon événement
          <ArrowRight className="ml-2 size-4" />
        </a>
      </div>
    </section>
  );
}