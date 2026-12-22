import { Target } from "lucide-react";
import { formatAmount } from "@/lib/event-utils";
import { useInvitation } from "@/components/event/InvitationLangProvider";

export default function FundProgress({ event, total }) {
  const { t } = useInvitation();
  const goal = Number(event.fund_goal) || 0;
  if (!goal || event.fund_enabled === false) return null;

  const collected = Number(total) || 0;
  const percent = Math.min(100, Math.round((collected / goal) * 100));

  return (
    <div className="surface-card rounded-3xl/85 p-6">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-plum/45">
        <Target className="size-3.5 text-gold" />
        {t("fund.title")}
      </div>

      {event.fund_goal_label ? (
        <p className="mt-2 font-display text-xl text-plum">{event.fund_goal_label}</p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-end gap-x-2 gap-y-1">
        <p className="font-display text-3xl leading-none text-plum">{formatAmount(collected)}</p>
        <p className="text-[12px] text-plum/50">
          {t("fund.collected")} {t("fund.of", { amount: formatAmount(goal) })}
        </p>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-plum/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-soft to-gold transition-all duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-plum/40">
        {percent === 0 ? t("fund.first") : t("fund.percent", { value: percent })}
      </p>
    </div>
  );
}