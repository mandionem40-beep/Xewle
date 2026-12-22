import { Image } from "@/components/ui/image";
import { useInvitation } from "@/components/event/InvitationLangProvider";

const initials = (name) =>
  String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export default function EventSponsors({ event }) {
  const { t } = useInvitation();
  const sponsors = (event.sponsors ?? []).filter((sponsor) => String(sponsor.name || "").trim());
  if (!sponsors.length) return null;

  return (
    <section className="bg-background px-5 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow text-gold">{t("sponsors.eyebrow")}</p>
        <h2 className="mt-3 font-display text-2xl text-plum sm:text-3xl">{t("sponsors.title")}</h2>
        <div className="gold-rule mx-auto mt-5 h-px w-16" />

        <div className="mt-9 flex flex-wrap justify-center gap-2.5 sm:gap-3 [&>*]:w-[calc(50%-0.3125rem)] sm:[&>*]:w-52">
          {sponsors.map((sponsor, index) => {
            const card = (
              <div className="surface-card flex h-full flex-col items-center justify-center gap-3 rounded-3xl px-3 py-6 transition group-hover:-translate-y-0.5">
                {sponsor.logo ? (
                  <Image
                    src={sponsor.logo}
                    alt={sponsor.name}
                    className="h-10 w-full object-contain"
                  />
                ) : (
                  <span className="grid size-14 place-items-center rounded-full border border-gold/50 bg-gradient-to-br from-gold-soft/60 to-gold/20 font-display text-[17px] tracking-wide text-plum">
                    {initials(sponsor.name)}
                  </span>
                )}
                <p className="text-[13px] font-medium leading-snug text-plum/80">
                  {sponsor.name}
                </p>
              </div>
            );

            return sponsor.url ? (
              <a
                key={`${sponsor.name}-${index}`}
                href={sponsor.url}
                target="_blank"
                rel="noreferrer"
                className="group block"
              >
                {card}
              </a>
            ) : (
              <div key={`${sponsor.name}-${index}`} className="group">
                {card}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}