import { BedDouble, Car, Gift } from "lucide-react";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function EventPracticalInfo({ event }) {
  const { t } = useInvitation();

  const items = [
    { icon: BedDouble, label: t("practical.stay"), value: event.accommodation },
    { icon: Car, label: t("practical.parking"), value: event.parking },
    { icon: Gift, label: t("practical.gifts"), value: event.gift_notes },
  ].filter((item) => item.value);

  if (!items.length) return null;

  return (
    <section className="bg-background px-5 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="eyebrow text-gold">{t("practical.title")}</p>
          <div className="gold-rule mx-auto mt-5 h-px w-20" />
        </div>

        <div className="mt-8 space-y-3">
          {items.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex gap-3 rounded-2xl border border-plum/10 bg-white/75 p-4 sm:p-5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-plum/5 text-plum">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.18em] text-plum/45">{label}</p>
                <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-plum/70">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}