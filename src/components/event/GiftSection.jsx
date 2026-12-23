import { Gift } from "lucide-react";
import GiftDialog from "@/components/event/GiftDialog";
import FundProgress from "@/components/event/FundProgress";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function GiftSection({ event, total, supporters }) {
  const { t } = useInvitation();
  const showGift = event.gifts_enabled !== false;

  return (
    <section className="bg-background px-5 pb-20 sm:px-6">
      <div className="mx-auto max-w-lg space-y-4">
        <FundProgress event={event} total={total} />

        {showGift ? (
          <div className="rounded-3xl border border-gold/40 bg-white/80 p-6 text-center sm:p-8">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-gold/15 text-plum">
              <Gift className="size-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-plum">{t("gift.title")}</h2>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-plum/60">
              {t("gift.text")}
            </p>
            <div className="mt-6">
              {event.online_payment ? (
                <GiftDialog event={event} />
              ) : (
                <p className="text-[13px] text-plum/70">{t("gift.soon")}</p>
              )}
            </div>
            {event.kind === "soutien" ? (
            <p className="mx-auto mt-4 max-w-sm text-[12px] leading-relaxed text-plum/65">
              {supporters ? `${supporters} don${supporters > 1 ? "s" : ""} confirmé${supporters > 1 ? "s" : ""}. ` : ""}
              Xéwlé ne vérifie pas les collectes : donnez à des personnes ou associations que vous connaissez.
            </p>
          ) : null}
            {event.online_payment ? (
              <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-plum/35">Wave · Orange Money · Carte</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}