import { useEffect, useState } from "react";
import { countdownTo } from "@/lib/event-utils";

export default function HeroCountdown({ date }) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    const tick = () => setTime(countdownTo(date));
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, [date]);

  const cells = [
    [time?.days, "jours"],
    [time?.hours, "heures"],
    [time?.minutes, "min"],
  ];
  return (
    <div className="mt-5 grid grid-cols-3 gap-2">
      {cells.map(([value, label]) => (
        <div key={label} className="rounded-xl bg-ivory py-2">
          <p className="font-display text-lg text-plum">{value === undefined ? "—" : String(value).padStart(2, "0")}</p>
          <p className="text-[9px] uppercase tracking-[0.15em] text-plum/55">{label}</p>
        </div>
      ))}
    </div>
  );
}
