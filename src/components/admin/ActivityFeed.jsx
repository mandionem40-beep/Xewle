import { ArrowDownToLine, ArrowUpFromLine, CalendarHeart, HandCoins, MessageCircleHeart, ScanLine, UserPlus } from "lucide-react";
import { Empty } from "@/components/admin/charts";
import { formatAmount } from "@/lib/event-utils";

const TYPES = {
  inscription: { icon: UserPlus, text: "a créé son compte", tone: "bg-violet-50 text-violet-800" },
  evenement: { icon: CalendarHeart, text: "a créé un événement", tone: "bg-gold/25 text-plum" },
  paiement: { icon: ArrowDownToLine, text: "Paiement reçu", tone: "bg-blue-50 text-blue-800" },
  sortie: { icon: ArrowUpFromLine, text: "Argent envoyé", tone: "bg-orange-50 text-orange-800" },
  demande: { icon: HandCoins, text: "demande un retrait", tone: "bg-rose-50 text-rose-800" },
  reponse: { icon: MessageCircleHeart, text: "a répondu à une invitation", tone: "bg-pink-50 text-pink-800" },
  entree: { icon: ScanLine, text: "a contrôlé un billet", tone: "bg-emerald-50 text-emerald-800" },
};

const ago = (value) => {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  if (minutes < 1440) return `il y a ${Math.floor(minutes / 60)} h`;
  return new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export default function ActivityFeed({ items }) {
  if (!items.length) return <Empty>Rien pour le moment. Chaque inscription, vente ou retrait s'affichera ici.</Empty>;
  return (
    <ol className="relative space-y-1 before:absolute before:bottom-5 before:left-[1.2rem] before:top-5 before:w-px before:bg-plum/10">
      {items.map((item, index) => {
        const { icon: Icon, text, tone } = TYPES[item.type];
        const money = item.type === "paiement" || item.type === "sortie";
        return (
          <li key={`${item.type}${item.at}${index}`} className="rise relative flex items-start gap-3 rounded-2xl py-2" style={{ "--i": Math.min(index, 12) }}>
            <span className={`relative grid size-10 shrink-0 place-items-center rounded-full ring-4 ring-white ${tone}`}>
              <Icon className="size-[1.1rem]" strokeWidth={1.9} />
            </span>
            <div className="min-w-0 flex-1 text-[14px] leading-snug">
              <p className="break-words">
                {money ? (
                  <strong className="font-medium">{text}</strong>
                ) : (
                  <>
                    <strong className="font-medium">{item.who}</strong> {text}
                  </>
                )}
              </p>
              <p className="mt-0.5 break-words text-[12px] text-plum/65">
                {[money ? item.who : "", item.detail, ago(item.at)].filter(Boolean).join(" · ")}
              </p>
            </div>
            {item.amount ? <strong className="shrink-0 whitespace-nowrap text-[14px] tabular-nums">{formatAmount(item.amount)}</strong> : null}
          </li>
        );
      })}
    </ol>
  );
}
