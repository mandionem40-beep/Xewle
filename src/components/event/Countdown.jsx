import { useEffect, useState } from "react";
import { countdownTo } from "@/lib/event-utils";
import { useInvitation } from "@/components/event/InvitationLangProvider";

const TONES = {
  dark: {
    cell: "border-ivory/20 bg-ivory/10 backdrop-blur-sm",
    value: "text-gold",
    label: "text-ivory/50",
  },
  light: {
    cell: "border-plum/10 bg-white",
    value: "text-plum",
    label: "text-plum/45",
  },
};

export default function Countdown({ date, tone = "dark" }) {
  const { t } = useInvitation();
  const [time, setTime] = useState(null);
  const styles = TONES[tone] ?? TONES.dark;

  useEffect(() => {
    const tick = () => setTime(countdownTo(date));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [date]);

  if (time?.done) {
    return (
      <p className={`text-[11px] uppercase tracking-[0.28em] ${styles.label}`}>
        {t("time.arrived")}
      </p>
    );
  }

  const cells = [
    { value: time?.days, label: t("time.days") },
    { value: time?.hours, label: t("time.hours") },
    { value: time?.minutes, label: t("time.minutes") },
    { value: time?.seconds, label: t("time.seconds") },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {cells.map((cell) => (
        <div key={cell.label} className={`rounded-xl border px-1 py-2.5 ${styles.cell}`}>
          <p className={`font-display text-xl leading-none sm:text-2xl ${styles.value}`}>
            {cell.value === undefined ? "—" : String(cell.value).padStart(2, "0")}
          </p>
          <p className={`mt-1 text-[9px] uppercase tracking-[0.18em] ${styles.label}`}>
            {cell.label}
          </p>
        </div>
      ))}
    </div>
  );
}