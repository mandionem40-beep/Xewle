import { CalendarDays, ChevronDown, MapPin } from "lucide-react";
import GoldFrame from "@/components/landing/GoldFrame";
import { Image } from "@/components/ui/image";
import Countdown from "@/components/event/Countdown";
import InvitationLangSwitcher from "@/components/event/InvitationLangSwitcher";
import { useInvitation } from "@/components/event/InvitationLangProvider";
import { sizedPhoto } from "@/lib/photo";
import { formatEventDate } from "@/lib/event-utils";

// La photo occupe tout l'écran et reste visible ; le texte se pose en bas, sur un dégradé.
export default function InvitationHero({ event }) {
  const { t } = useInvitation();

  return (
    <header className="relative isolate flex min-h-[100svh] flex-col items-center justify-end overflow-hidden px-5 pb-6 pt-40 text-center sm:px-6 sm:pb-10">
      {event.cover_image ? (
        <Image
          src={sizedPhoto(event.cover_image, 1400)}
          alt=""
          fetchPriority="high"
          className="hero-photo absolute inset-0 -z-10 h-full w-full object-cover object-[50%_18%]"
        />
      ) : (
        <div className="plum-gradient grain absolute inset-0 -z-10" />
      )}
      {["mariage", "bapteme"].includes(event.event_type) ? <GoldFrame className="-z-10 opacity-90" /> : null}
      <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-plum-deep/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[78%] bg-gradient-to-t from-plum-deep via-plum-deep/85 via-45% to-transparent" />

      <div className="absolute right-3 top-4 z-20 sm:right-6 sm:top-6">
        <InvitationLangSwitcher />
      </div>

      <div className="animate-fade-up w-full max-w-xl">
        <p className="flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.26em] text-gold-soft [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]">
          <span className="h-px w-7 bg-gold/70" />
          {event.kind === "billetterie" ? "Billets en vente" : t("hero.invited")}
          <span className="h-px w-7 bg-gold/70" />
        </p>

        <h1 className="mt-4 text-balance font-display text-[2.7rem] leading-[1.04] text-ivory [text-shadow:0_2px_24px_rgba(0,0,0,0.35)] sm:text-7xl">
          {event.names}
        </h1>

        {event.tagline ? (
          <p className="mx-auto mt-3 max-w-md text-balance font-display text-base italic leading-snug text-ivory/90 sm:text-lg">
            {event.tagline}
          </p>
        ) : null}

        {event.organizer_name ? (
          <p className="mt-2.5 text-[13px] text-ivory/80">Organisé par {event.organizer_name}</p>
        ) : null}

        <div className="mt-5 space-y-1.5 text-[14px] text-ivory/90">
          <p className="flex items-center justify-center gap-2 first-letter:uppercase">
            <CalendarDays className="size-4 shrink-0 text-gold" />
            {formatEventDate(event.event_date)}
          </p>
          {event.venue_name ? (
            <p className="flex items-center justify-center gap-2 px-4">
              <MapPin className="size-4 shrink-0 text-gold" />
              {event.venue_name}
            </p>
          ) : null}
        </div>

        {event.countdown_enabled === false ? null : (
          <div className="mx-auto mt-5 max-w-sm">
            <Countdown date={event.event_date} tone="dark" />
          </div>
        )}

        <a
          href="#invitation"
          className="mx-auto mt-5 inline-flex min-h-11 flex-col items-center justify-center text-[12px] text-ivory/75 transition hover:text-gold"
        >
          {t("hero.discover")}
          <ChevronDown className="size-4 animate-bounce" />
        </a>
      </div>
    </header>
  );
}
