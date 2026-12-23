import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, HandCoins, PiggyBank, TrendingUp, Undo2 } from "lucide-react";
import { ReceiptList } from "@/components/admin/CashDesk";
import { Bars, Card, Donut, Empty, INK, Metric, Trend } from "@/components/admin/charts";
import { MONEY_LABELS } from "@/components/admin/labels";
import { Chips, ExportButton } from "@/components/admin/ListTools";
import { withReport } from "@/lib/admin-guard";
import { getCashDesk } from "@/lib/cashier-fns";
import { downloadCsv } from "@/lib/csv";
import { formatAmount } from "@/lib/event-utils";
import { periodText } from "@/lib/periods";
import { getLedger } from "@/lib/pilot-fns";

export const Route = createFileRoute("/_authed/admin/argent")({
  ...withReport,
  loader: async (options) => {
    const [report, ledger, desk] = await Promise.all([
      withReport.loader(options),
      getLedger({ data: { days: options.deps.days } }),
      getCashDesk(),
    ]);
    return { report, ledger, desk, days: options.deps.days };
  },
  component: MoneyPage,
});

const when = (value) => new Date(value).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const EARNED = [
  { id: "Ticket", label: "Billets", color: "#8E2F5F" },
  { id: "Gift", label: "Cadeaux et dons", color: "#C27A12" },
  { id: "pack", label: "Pack Événement", color: "#2F6FB5" },
  { id: "pro", label: "Pro", color: "#1E8A6A" },
];

function MoneyPage() {
  const { report, ledger, desk, days } = Route.useLoaderData();
  const [way, setWay] = useState("");
  const [limit, setLimit] = useState(20);
  const { series, period, previous, totals } = report;
  const text = periodText(days);
  const values = (key) => series.slice(-30).map((row) => Number(row[key]));
  const rows = ledger.filter((row) => !way || row.way === way);
  const cash = totals.money_in - totals.money_out;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric index={0} icon={ArrowDownToLine} label="Entrées" hint={text} value={period.money_in} before={previous.money_in} values={values("money_in")} format={formatAmount} />
        <Metric index={1} icon={ArrowUpFromLine} label="Sorties" neutral hint={text} value={period.money_out} before={previous.money_out} values={values("money_out")} format={formatAmount} />
        <Metric index={2} icon={TrendingUp} label="Mes gains" hint={text} value={period.earned} before={previous.earned} values={values("earned")} format={formatAmount} />
        <Metric index={3} icon={PiggyBank} label="En caisse" hint="entrées moins sorties, depuis le début" value={cash} format={formatAmount} />
        <Metric index={4} icon={HandCoins} label="Dû aux organisateurs" hint="ne vous appartient pas" value={totals.owed} format={formatAmount} />
        <Metric index={5} icon={Undo2} label="À rembourser" hint="payés deux fois" value={totals.to_refund} format={formatAmount} />
      </div>

      <Card title="Entrées et sorties" hint={text} index={2}>
        <Trend
          series={series}
          format={formatAmount}
          lines={[
            { key: "money_in", label: "Entrées", color: INK.in },
            { key: "money_out", label: "Sorties", color: INK.out },
          ]}
        />
        <p className="mt-4 text-[12px] leading-relaxed text-plum/65">
          Les frais de l'agrégateur ne sont pas déduits ici : Xéwlé ne les connaît pas. Comparez avec votre relevé PayDunya ou PayTech.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="D'où viennent vos gains" hint={text} index={3}>
          <Donut center="FCFA" format={formatAmount} items={EARNED.map((item) => ({ ...item, value: Number(report.earned_by?.[item.id] ?? 0) }))} />
        </Card>
        <Card title="Meilleurs organisateurs" hint={`Ce qu'ils vous ont rapporté, ${text}`} index={4}>
          <Bars
            format={formatAmount}
            empty="Aucune vente en ligne sur cette période."
            items={(report.top_hosts ?? []).map((host) => ({ id: host.id, label: host.name, value: host.earned, hint: `${formatAmount(host.sales)} de ventes` }))}
          />
        </Card>
      </div>

      <Card title="Derniers paiements reçus" hint="Un paiement en double se rembourse depuis votre agrégateur" index={5}>
        <ReceiptList receipts={desk.receipts} />
      </Card>

      <Card
        title="Journal de caisse"
        hint={`Chaque mouvement ${text}`}
        index={6}
        action={
          <ExportButton
            run={() =>
              downloadCsv(
                "xewle-caisse",
                [
                  ["Date", (row) => new Date(row.paid_at).toLocaleString("fr-FR")],
                  ["Sens", (row) => (row.way === "entree" ? "Entrée" : "Sortie")],
                  ["Type", (row) => MONEY_LABELS[row.kind] ?? row.kind],
                  ["Libellé", (row) => row.label],
                  ["Organisateur", (row) => row.host],
                  ["Événement", (row) => row.event],
                  ["Montant FCFA", (row) => row.amount],
                  ["Gain Xéwlé FCFA", (row) => row.earned],
                ],
                ledger,
              )
            }
          />
        }
      >
        <Chips
          label="Sens"
          value={way}
          onChange={setWay}
          options={[
            { id: "", label: "Tout" },
            { id: "entree", label: "Entrées" },
            { id: "sortie", label: "Sorties" },
          ]}
        />
        {rows.length ? (
          <ul className="mt-3 divide-y divide-plum/10">
            {rows.slice(0, limit).map((row) => (
              <li key={`${row.way}${row.id}`} className="flex items-center gap-3 py-3">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-full text-white"
                  style={{ background: row.way === "entree" ? INK.in : INK.out }}
                >
                  {row.way === "entree" ? <ArrowDownToLine className="size-[1.1rem]" /> : <ArrowUpFromLine className="size-[1.1rem]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px]">{row.event || row.label || MONEY_LABELS[row.kind]}</p>
                  <p className="truncate text-[12px] text-plum/65">
                    {[MONEY_LABELS[row.kind], row.host, when(row.paid_at)].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="whitespace-nowrap text-[14px] font-medium tabular-nums">
                    {row.way === "entree" ? "+" : "−"} {formatAmount(row.amount)}
                  </p>
                  {row.earned ? <p className="text-[12px] text-plum/65">gain {formatAmount(row.earned)}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <Empty>Aucun mouvement sur cette période.</Empty>
          </div>
        )}
        {rows.length > limit ? (
          <button type="button" onClick={() => setLimit(limit + 40)} className="btn-glass mt-3 h-11 w-full rounded-full border border-plum/15 text-[13px]">
            Voir plus
          </button>
        ) : null}
      </Card>
    </>
  );
}
