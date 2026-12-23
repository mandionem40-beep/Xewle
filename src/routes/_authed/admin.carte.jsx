import { createFileRoute } from "@tanstack/react-router";
import { Bars, Card } from "@/components/admin/charts";
import { KIND_LABELS } from "@/components/admin/labels";
import SenegalMap from "@/components/admin/SenegalMap";
import { withReport } from "@/lib/admin-guard";
import { eventTypeLabel } from "@/lib/event-utils";
import { periodText } from "@/lib/periods";

export const Route = createFileRoute("/_authed/admin/carte")({
  ...withReport,
  loader: async (options) => ({ report: await withReport.loader(options), days: options.deps.days }),
  component: MapPage,
});

const countryName = (code) => new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code;

function MapPage() {
  const { report, days } = Route.useLoaderData();
  const { map, kinds, types } = report;
  const outside = [
    ...map.countries.map(({ code, n }) => ({ id: code, label: countryName(code), value: n })),
    { id: "inconnu", label: "Lieu inconnu", value: map.unknown },
  ];
  return (
    <>
      <Card title="Où Xéwlé est utilisé" hint={`Visites et ventes ${periodText(days)}. Événements, billets et organisateurs depuis le début.`} index={0}>
        <SenegalMap map={map} />
        <p className="mt-5 text-[12px] leading-relaxed text-plum/65">
          Les visites sont placées selon la connexion internet du visiteur : au Sénégal, beaucoup de connexions mobiles sont vues à Dakar
          même depuis une autre région. Les événements sont placés selon leur adresse, donc plus fiables.
          {map.elsewhere ? ` ${map.elsewhere} événement${map.elsewhere > 1 ? "s sont" : " est"} hors du Sénégal ou sans lieu précis.` : ""}
          <br />
          Contours : Gouvernement du Sénégal, OCHA ROWCA, geoBoundaries (CC BY 3.0 IGO).
        </p>
      </Card>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card title="Visites hors du Sénégal" hint={periodText(days)} index={1}>
          <Bars items={outside} empty="Aucune visite de l'étranger sur cette période." />
        </Card>
        <Card title="Genres d'événements" hint="Depuis le début" index={2}>
          <Bars items={Object.entries(kinds ?? {}).map(([id, n]) => ({ id, label: KIND_LABELS[id], value: n })).sort((a, z) => z.value - a.value)} empty="Pas encore d'événement." />
        </Card>
        <Card title="Occasions préférées" hint="Depuis le début" index={3}>
          <Bars items={(types ?? []).map(({ id, n }) => ({ id, label: eventTypeLabel(id), value: n }))} empty="Pas encore d'événement." />
        </Card>
      </div>
    </>
  );
}
