import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarHeart, Eye, HandCoins, Ticket, TrendingUp, UserPlus, WalletCards } from "lucide-react";
import ActivityFeed from "@/components/admin/ActivityFeed";
import { Bars, Card, Donut, Empty, Funnel, HeatGrid, INK, Metric, Trend } from "@/components/admin/charts";
import { DEVICE_LABELS, PLAN_COLORS, SOURCE_LABELS } from "@/components/admin/labels";
import SenegalMap from "@/components/admin/SenegalMap";
import CountUp from "@/components/metrics/CountUp";
import { withReport } from "@/lib/admin-guard";
import { formatAmount } from "@/lib/event-utils";
import { periodText } from "@/lib/periods";
import { getActivity, getBadges } from "@/lib/pilot-fns";
import { planLabel } from "@/lib/plans";

export const Route = createFileRoute("/_authed/admin/")({
  ...withReport,
  loader: async (options) => {
    const report = await withReport.loader(options);
    if (!report) return null;
    const [feed, badges] = await Promise.all([getActivity({ data: { type: "", limit: 10 } }), getBadges()]);
    return { report, days: options.deps.days, feed, badges };
  },
  component: Home,
});

const CURVES = [
  { id: "argent", label: "Argent", lines: [{ key: "money_in", label: "Entrées", color: INK.in }, { key: "money_out", label: "Sorties", color: INK.out }], format: formatAmount },
  { id: "gains", label: "Mes gains", lines: [{ key: "earned", label: "Gains Xéwlé", color: INK.main }], format: formatAmount },
  { id: "visites", label: "Visites", lines: [{ key: "visits", label: "Visites", color: INK.main }] },
  { id: "inscrits", label: "Inscrits", lines: [{ key: "signups", label: "Nouveaux inscrits", color: INK.main }] },
  { id: "evenements", label: "Événements", lines: [{ key: "events", label: "Événements créés", color: INK.main }] },
  { id: "billets", label: "Billets", lines: [{ key: "tickets", label: "Billets", color: INK.main }] },
];

const greeting = () => (new Date().getHours() < 18 && new Date().getHours() > 4 ? "Bonjour" : "Bonsoir");

function Todo({ to, children }) {
  return (
    <li className="rise">
      <Link to={to} className="flex min-h-14 items-center gap-3 rounded-2xl border border-gold/60 bg-gold/20 px-4 py-3 text-[14px] font-medium text-plum transition hover:bg-gold/30">
        <span className="size-2.5 shrink-0 rounded-full bg-orange-500" />
        <span className="flex-1">{children}</span>
        <ArrowRight className="size-4 shrink-0" />
      </Link>
    </li>
  );
}

function More({ to, children }) {
  return (
    <Link to={to} search={(current) => current} className="inline-flex min-h-10 shrink-0 items-center gap-1 text-[13px] font-medium text-plum underline decoration-gold underline-offset-4">
      {children} <ArrowRight className="size-3.5" />
    </Link>
  );
}

function Home() {
  const data = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const [curve, setCurve] = useState("argent");
  if (!data) return null;

  const { report, days, feed, badges } = data;
  const { series, period, previous, totals, plans, map } = report;
  const today = series.at(-1);
  const yesterday = series.at(-2);
  const values = (key) => series.slice(-30).map((row) => Number(row[key]));
  const shown = CURVES.find((item) => item.id === curve);
  const text = periodText(days);

  const daily = [
    { label: "Visites", key: "visits" },
    { label: "Inscrits", key: "signups" },
    { label: "Événements", key: "events" },
    { label: "Billets", key: "tickets" },
    { label: "Argent entré", key: "money_in", format: formatAmount },
    { label: "Argent sorti", key: "money_out", format: formatAmount },
  ];

  return (
    <>
      <section className="plum-gradient grain rise overflow-hidden rounded-3xl p-5 text-ivory sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[13px] text-ivory/80">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="size-2.5 rounded-full bg-emerald-400" />
              </span>
              {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <p className="mt-1.5 font-display text-3xl sm:text-4xl">
              {greeting()} {(user.full_name || "").split(" ")[0]}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-[13px] text-ivory/80">Gagné par Xéwlé depuis le début</p>
            <p className="mt-1 font-display text-3xl text-gold-soft">
              <CountUp value={totals.earned} format={formatAmount} />
            </p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
          {daily.map(({ label, key, format }) => (
            <div key={key} className="glass-dark min-w-0 rounded-2xl px-3.5 py-3">
              <dt className="text-[13px] text-ivory/80">{label}</dt>
              <dd className="mt-1 whitespace-nowrap font-display text-[clamp(1.05rem,5vw,1.5rem)] xl:text-xl">
                <CountUp value={today[key]} format={format} />
              </dd>
              <dd className="mt-0.5 text-[12px] text-ivory/70">hier : {format ? format(yesterday[key]) : yesterday[key]}</dd>
            </div>
          ))}
        </dl>
      </section>

      {badges.withdrawals || badges.refunds || !badges.live ? (
        <ul className="grid grid-cols-1 gap-2 lg:grid-cols-3">
          {badges.live ? null : <Todo to="/admin/reglages">Branchez l'agrégateur pour ouvrir les paiements</Todo>}
          {badges.withdrawals ? <Todo to="/admin/retraits">{badges.withdrawals} retrait{badges.withdrawals > 1 ? "s" : ""} à valider</Todo> : null}
          {badges.refunds ? <Todo to="/admin/argent">{badges.refunds} paiement{badges.refunds > 1 ? "s" : ""} à rembourser</Todo> : null}
        </ul>
      ) : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric index={1} icon={TrendingUp} label="Mes gains" hint={text} value={period.earned} before={previous.earned} values={values("earned")} format={formatAmount} />
        <Metric index={2} icon={WalletCards} label="Argent encaissé" hint={text} value={period.money_in} before={previous.money_in} values={values("money_in")} format={formatAmount} />
        <Metric index={3} icon={UserPlus} label="Nouveaux inscrits" hint={`${totals.users} au total`} value={period.signups} before={previous.signups} values={values("signups")} />
        <Metric index={4} icon={Eye} label="Visites" hint={text} value={period.visits} before={previous.visits} values={values("visits")} />
        <Metric index={5} icon={CalendarHeart} label="Événements créés" hint={`${totals.upcoming} à venir`} value={period.events} before={previous.events} values={values("events")} />
        <Metric index={6} icon={Ticket} label="Billets délivrés" hint={`${totals.used} déjà entrés`} value={period.tickets} before={previous.tickets} values={values("tickets")} />
        <Metric index={7} icon={UserPlus} label="Comptes actifs" hint={text} value={totals.active_users} />
        <Metric index={8} icon={HandCoins} label="Dû aux organisateurs" hint="à leur reverser" value={totals.owed} format={formatAmount} />
      </div>

      <Card title="Évolution" hint={text} index={3} action={<More to="/admin/argent">Détail</More>}>
        <div role="group" aria-label="Mesure" className="scrollbar-none -mx-1 mb-5 flex gap-1.5 overflow-x-auto px-1">
          {CURVES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === curve}
              onClick={() => setCurve(item.id)}
              className={`h-10 shrink-0 rounded-full px-4 text-[13px] transition ${item.id === curve ? "bg-plum font-medium text-ivory" : "bg-plum/[0.06] text-plum hover:bg-plum/10"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Trend key={curve} series={series} lines={shown.lines} format={shown.format} />
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Activité récente" index={4} action={<More to="/admin/activite">Tout voir</More>}>
          <ActivityFeed items={feed} />
        </Card>
        <Card title="Au Sénégal" hint={text} index={5} action={<More to="/admin/carte">Agrandir</More>}>
          <SenegalMap map={map} compact />
        </Card>
        <Card title="Gratuit ou payant" hint="Formule actuelle de chaque organisateur inscrit" index={6} action={<More to="/admin/formules">Détail</More>}>
          <Donut center="comptes" items={["decouverte", "pack", "pro"].map((id) => ({ label: id === "decouverte" ? "Gratuit" : planLabel(id), value: plans?.[id] ?? 0, color: PLAN_COLORS[id] }))} />
        </Card>
        <Card title="Événements qui rapportent" hint={`Vos gains, ${text}`} index={7} action={<More to="/admin/evenements">Tous</More>}>
          <Bars
            format={formatAmount}
            empty="Aucune vente en ligne sur cette période."
            items={(report.top_events ?? []).slice(0, 5).map((event) => ({ id: event.id, label: event.names, value: event.earned, hint: `${formatAmount(event.sales)} de ventes` }))}
          />
        </Card>
        <Card title="Du curieux au vendeur" hint={text} index={8}>
          <Funnel
            steps={[
              { label: "Visites du site", value: report.funnel.visits },
              { label: "Comptes créés", value: report.funnel.signups },
              { label: "Ont publié un événement", value: report.funnel.creators },
              { label: "Ont vendu en ligne", value: report.funnel.sellers },
            ]}
          />
        </Card>
        <Card title="Heures d'affluence" hint={`Visites par jour et par heure, ${text}`} index={9}>
          <HeatGrid cells={report.hours ?? []} />
        </Card>
        <Card title="D'où viennent les visiteurs" hint={text} index={10}>
          <Bars items={(report.sources ?? []).map(({ id, n }) => ({ id, label: SOURCE_LABELS[id] ?? "Autres sites", value: n }))} empty="Pas encore de visite sur cette période." />
        </Card>
        <Card title="Téléphones et ordinateurs" hint={text} index={11}>
          {report.devices ? (
            <Bars items={Object.entries(report.devices).map(([id, n]) => ({ id, label: DEVICE_LABELS[id] ?? "Non mesuré", value: n })).sort((a, z) => z.value - a.value)} />
          ) : (
            <Empty>Pas encore de visite sur cette période.</Empty>
          )}
        </Card>
      </div>
    </>
  );
}
