import Logo from "@/components/brand/Logo";

export default function SiteFooter() {
  return (
    <footer className="plum-gradient grain text-ivory">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="size-14" />
            <span className="font-display text-3xl font-semibold">Xéwlé</span>
          </div>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-ivory/60">
            Hier, le griot battait le tam-tam pour annoncer la nouvelle. Aujourd'hui, un lien suffit.
            Faire-part, billets et appels à soutien, pensés pour l'Afrique.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-3 text-[13px] text-ivory/60">
          <a href="/dashboard" className="transition hover:text-gold">
            Créer un événement
          </a>
          <a href="/tarifs" className="transition hover:text-gold">
            Tarifs
          </a>
          <a href="/login" className="transition hover:text-gold">
            Espace organisateur
          </a>
          <a href="/#fonctionnalites" className="transition hover:text-gold">
            Fonctionnalités
          </a>
          <a href="/confidentialite" className="transition hover:text-gold">
            Confidentialité
          </a>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-[11px] uppercase tracking-[0.2em] text-ivory/50">
          © 2026 Xéwlé · Fait avec soin pour vos plus beaux jours
        </p>
      </div>
    </footer>
  );
}