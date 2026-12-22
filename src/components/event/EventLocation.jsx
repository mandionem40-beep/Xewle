import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { MapPin, Navigation } from "lucide-react";
import { directionsLink } from "@/lib/directions";
import { useInvitation } from "@/components/event/InvitationLangProvider";

const LocationMap = lazy(() => import("@/components/map/LocationMap"));

export default function EventLocation({ event }) {
  const { t } = useInvitation();
  const hasPoint = typeof event.latitude === "number" && typeof event.longitude === "number";
  if (!hasPoint && !event.venue_name && !event.venue_address) return null;

  const directionsUrl = directionsLink(event);

  return (
    <section className="border-y border-plum/10 bg-white/60 px-5 py-20 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="eyebrow text-gold">{t("location.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-plum">{t("location.title")}</h2>
        </div>

        <div className="mt-10 overflow-hidden surface-card rounded-3xl shadow-[0_30px_60px_-40px_rgba(91,26,58,0.5)]">
          {hasPoint ? (
            <div className="h-56 w-full sm:h-80">
              <ClientOnly
                fallback={
                  <div className="grid h-full place-items-center bg-plum/5 text-xs text-plum/40">
                    {t("location.loading")}
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div className="grid h-full place-items-center bg-plum/5 text-xs text-plum/40">
                      {t("location.loading")}
                    </div>
                  }
                >
                  <LocationMap
                    lat={event.latitude}
                    lng={event.longitude}
                    label={event.venue_name || event.venue_address}
                  />
                </Suspense>
              </ClientOnly>
            </div>
          ) : null}

          <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex gap-3">
              <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-plum/5 text-plum">
                <MapPin className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-lg text-plum">
                  {event.venue_name || t("location.tbc")}
                </p>
                {event.venue_address ? (
                  <p className="mt-0.5 text-[13px] leading-relaxed text-plum/55">
                    {event.venue_address}
                  </p>
                ) : null}
              </div>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 w-full shrink-0 items-center justify-center rounded-full bg-plum px-5 text-[13px] font-medium text-ivory btn-plum sm:w-auto"
            >
              <Navigation className="mr-2 size-3.5" />
              {t("location.directions")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}