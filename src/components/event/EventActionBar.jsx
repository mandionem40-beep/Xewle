import { useEffect, useState } from "react";
import { Gift, MailCheck, HandHeart, Navigation, Ticket, UserPlus } from "lucide-react";
import { examplePitch } from "@/components/event/ExampleCta";
import { directionsLink } from "@/lib/directions";
import { useInvitation } from "@/components/event/InvitationLangProvider";

const SIDE = "btn-glass grid size-12 shrink-0 place-items-center rounded-full border border-plum/10 text-plum";

// Actions de l'invité à portée du pouce, une fois la couverture dépassée.
export default function EventActionBar({ event, past, example = false }) {
  const { t } = useInvitation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const isTicketing = event.kind === "billetterie";
  const directions = directionsLink(event);
  const isSupport = event.kind === "soutien";
  const MainIcon = isTicketing ? Ticket : isSupport ? HandHeart : MailCheck;
  const main = isTicketing
    ? { href: "#billets", label: "action.tickets" }
    : isSupport
      ? { href: event.gifts_enabled || !event.needs?.length ? "#cadeau" : "#besoins", label: "action.support" }
      : { href: "#reponse", label: "action.reply" };
  if (past) return null;

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition duration-500 md:hidden ${
        visible ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"
      }`}
    >
      <div className="glass mx-auto flex max-w-md items-center gap-2 rounded-full p-1.5">
        {example ? (
          <a
            href="/evenements/nouveau"
            className="btn-gold flex h-12 min-w-0 flex-1 items-center justify-center rounded-full bg-gold px-3 text-[13px] font-medium text-plum-deep"
          >
            <span className="truncate">{examplePitch(event.kind).action}</span>
          </a>
        ) : directions ? (
          <a href={directions} target="_blank" rel="noreferrer" aria-label={t("location.directions")} className={SIDE}>
            <Navigation className="size-5" />
          </a>
        ) : null}
        <a
          href={main.href}
          className="btn-plum flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-medium text-ivory"
        >
          {example ? null : <MainIcon className="size-4 shrink-0 text-gold-soft" />}
          <span className="truncate">{t(main.label)}</span>
        </a>
        {example ? null : isSupport ? (
          <a href="#reponse" aria-label={t("action.reply")} className={SIDE}>
            <UserPlus className="size-5" />
          </a>
        ) : !isTicketing && event.gifts_enabled ? (
          <a href="#cadeau" aria-label={t("gift.button")} className={SIDE}>
            <Gift className="size-5" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
