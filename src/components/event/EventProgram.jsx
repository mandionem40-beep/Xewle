import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function EventProgram({ items }) {
  const { t } = useInvitation();
  if (!items?.length) return null;

  return (
    <section className="border-y border-plum/10 bg-white/60 px-5 py-20 sm:px-6">
      <div className="mx-auto max-w-xl">
        <div className="text-center">
          <p className="eyebrow text-gold">{t("program.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-plum">{t("program.title")}</h2>
        </div>

        <ol className="mt-11">
          {items.map((item, index) => (
            <li key={`${item.time}-${index}`} className="flex gap-5 pb-8 last:pb-0">
              <div className="flex flex-col items-center">
                <span className="mt-2 size-2.5 shrink-0 rounded-full bg-gold" />
                {index < items.length - 1 ? <span className="mt-1 w-px flex-1 bg-plum/15" /> : null}
              </div>
              <div className="-mt-0.5">
                <p className="font-display text-lg text-plum">{item.time}</p>
                <p className="mt-0.5 text-sm font-medium text-plum/80">{item.title}</p>
                {item.details ? (
                  <p className="mt-1 text-[13px] leading-relaxed text-plum/55">{item.details}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}