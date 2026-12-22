import { ArrowDownToLine, CalendarHeart, Ticket, UsersRound } from "lucide-react";
import CountUp from "@/components/metrics/CountUp";

const TILES = [
  { key: "organizers", label: "Organisateurs", icon: UsersRound },
  { key: "events", label: "Événements", icon: CalendarHeart },
  { key: "tickets", label: "Billets payés", icon: Ticket },
  { key: "pendingWithdrawals", label: "Retraits à traiter", icon: ArrowDownToLine },
];

export default function AdminOverview({ overview }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map(({ key, label, icon: Icon }) => (
        <div key={key} className="glass-dark rounded-3xl p-4">
          <Icon className="size-5 text-gold" strokeWidth={1.8} />
          <p className="mt-4 font-display text-4xl leading-none text-gold-soft">
            <CountUp value={overview?.[key]} />
          </p>
          <p className="mt-2 text-[12px] text-ivory/75">{label}</p>
        </div>
      ))}
    </div>
  );
}
