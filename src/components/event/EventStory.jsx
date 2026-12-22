import { Shirt } from "lucide-react";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function EventStory({ event }) {
  const { t } = useInvitation();
  if (!event.story && !event.dress_code) return null;

  return (
    <section id="invitation" className="bg-background px-5 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow text-gold">{t("story.eyebrow")}</p>
        <div className="gold-rule mx-auto mt-5 h-px w-20" />
        {event.story ? (
          <p className="mt-8 whitespace-pre-line text-[15px] leading-[1.9] text-plum/75">
            {event.story}
          </p>
        ) : null}

        {event.dress_code ? (
          <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-plum/15 bg-white/70 px-5 py-2.5 text-[12px] text-plum/70">
            <Shirt className="size-3.5 shrink-0 text-gold" />
            {t("story.dress")} : {event.dress_code}
          </div>
        ) : null}
      </div>
    </section>
  );
}