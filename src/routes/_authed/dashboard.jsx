import { createFileRoute, Link } from "@tanstack/react-router";
import { Banknote, Eye, Gift, Plus, Ticket } from "lucide-react";
import { listMyEvents } from "@/lib/server-fns";
import { getMyFinances } from "@/lib/finance-fns";
import { formatAmount } from "@/lib/event-utils";
import PresenceHero from "@/components/metrics/PresenceHero";
import EventCard from "@/components/dashboard/EventCard";
import StatTile from "@/components/dashboard/StatTile";
import BalanceCard from "@/components/dashboard/BalanceCard";
import PresencePanel from "@/components/dashboard/PresencePanel";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({ meta: [{ title: "Mes événements · Xéwlé" }] }),
  loader: async () => {
    const [eventsData, finances] = await Promise.all([listMyEvents(), getMyFinances()]);
    return { ...eventsData, finances };
  },
  // Revenir sur la page dans les 30 s n'interroge pas de nouveau le serveur.
  staleTime: 30_000,
  component: DashboardPage,
});

function DashboardPage() {
  const { events, presentList, finances } = Route.useLoaderData();
  const { user } = Route.useRouteContext();

  const totals = events.reduce(
    (accumulator, event) => ({
      present: accumulator.present + (event.stats?.present ?? 0),
      absent: accumulator.absent + (event.stats?.absent ?? 0),
      pending: accumulator.pending + (event.stats?.pending ?? 0),
      guests: accumulator.guests + (event.stats?.guests ?? 0),
      visits: accumulator.visits + (event.stats?.visits ?? 0),
      tickets: accumulator.tickets + (event.stats?.tickets ?? 0),
      revenue: accumulator.revenue + (event.stats?.revenue ?? 0),
      gifts: accumulator.gifts + (event.stats?.gifts ?? 0),
    }),
    { present: 0, absent: 0, pending: 0, guests: 0, visits: 0, tickets: 0, revenue: 0, gifts: 0 },
  );

  const firstName = (user?.full_name || "").trim().split(" ")[0];

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-gold">Espace organisateur</p>
          <h1 className="mt-2 font-display text-3xl text-plum sm:text-4xl">
            {firstName ? `Bonjour ${firstName}` : "Bonjour"}
          </h1>
          <p className="mt-1.5 text-[13px] text-plum/55">
            Faire-part et billetteries : suivez les réponses, les cadeaux et les ventes de tickets.
          </p>
        </div>
        <Link
          to="/evenements/nouveau"
          className="hidden h-11 w-fit items-center rounded-full bg-plum px-5 text-[13px] font-medium text-ivory btn-plum md:inline-flex"
        >
          <Plus className="mr-1.5 size-4" />
          Créer un événement
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PresenceHero totals={totals} />
        <BalanceCard finances={finances} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Eye} label="Consultations" value={totals.visits} hint="Vues de vos pages" />
        <StatTile icon={Ticket} label="Billets payés" value={totals.tickets} hint="Toutes billetteries" />
        <StatTile
          icon={Banknote}
          label="Montant des billets"
          value={totals.revenue}
          format={formatAmount}
          hint="Paiements confirmés"
        />
        <StatTile
          icon={Gift}
          label="Cadeaux annoncés"
          value={totals.gifts}
          format={formatAmount}
          hint="Reçus et en attente"
        />
      </div>

      {events.length ? (
        <div>
          <h2 className="font-display text-xl text-plum">Mes événements</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-plum/20 bg-white/60 px-6 py-16 text-center">
          <p className="font-display text-2xl text-plum">Votre premier événement vous attend</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-plum/55">
            Un faire-part de mariage ou une billetterie de concert : créez votre page et partagez-la
            sur WhatsApp en quelques minutes.
          </p>
          <Link
            to="/evenements/nouveau"
            className="mt-7 inline-flex h-11 items-center rounded-full bg-plum px-6 text-[13px] font-medium text-ivory btn-plum"
          >
            <Plus className="mr-1.5 size-4" />
            Créer mon événement
          </Link>
        </div>
      )}

      {events.length ? <PresencePanel rsvps={presentList} events={events} /> : null}
    </div>
  );
}