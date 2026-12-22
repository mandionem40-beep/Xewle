import { Heart } from "lucide-react";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function EventThanks() {
  const { t } = useInvitation();

  return (
    <section className="bg-background px-5 py-16 sm:px-6">
      <div className="mx-auto max-w-xl rounded-3xl border border-gold/40 bg-white/85 p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-gold/15 text-plum">
          <Heart className="size-5" />
        </span>
        <h2 className="mt-5 font-display text-2xl text-plum sm:text-3xl">{t("thanks.title")}</h2>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-plum/60">
          {t("thanks.text")}
        </p>
      </div>
    </section>
  );
}