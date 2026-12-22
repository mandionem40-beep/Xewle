import Logo from "@/components/brand/Logo";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function InvitationFooter() {
  const { t } = useInvitation();

  return (
    <footer className="plum-gradient grain px-6 pb-32 pt-14 text-center md:pb-14">
      <Logo className="mx-auto size-16" />
      <p className="mt-4 font-display text-2xl text-ivory">Xewlé</p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-ivory/40">
        {t("footer.tagline")}
      </p>
      <a
        href="/"
        className="mt-7 inline-flex h-10 items-center rounded-full border border-gold/40 px-5 text-[12px] text-gold transition hover:bg-gold/10"
      >
        {t("footer.cta")}
      </a>
    </footer>
  );
}