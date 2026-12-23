import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { EyeOff, ExternalLink, RotateCcw, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Empty } from "@/components/admin/charts";
import { KIND_LABELS } from "@/components/admin/labels";
import { Chips, ExportButton, Pager, SearchBox, SortBox, loadAll } from "@/components/admin/ListTools";
import { adminOnly } from "@/lib/admin-guard";
import { downloadCsv } from "@/lib/csv";
import { eventKindLabel, eventTypeLabel, formatAmount, formatEventDate } from "@/lib/event-utils";
import { getEvents, PAGE_SIZE, setEventSuspended } from "@/lib/pilot-fns";

const KINDS = ["", "faire_part", "billetterie", "soutien", "suspendu"];
const SORTS = ["recents", "gains", "ventes", "visites", "billets"];

export const Route = createFileRoute("/_authed/admin/evenements")({
  beforeLoad: adminOnly,
  validateSearch: (search) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : undefined,
    genre: KINDS.includes(search.genre) ? search.genre : undefined,
    tri: SORTS.includes(search.tri) ? search.tri : undefined,
    debut: Number(search.debut) > 0 ? Math.floor(Number(search.debut)) : undefined,
  }),
  loaderDeps: ({ search }) => ({ search: search.q ?? "", kind: search.genre ?? "", sort: search.tri ?? "recents", offset: search.debut ?? 0 }),
  loader: ({ deps }) => getEvents({ data: deps }),
  component: EventsPage,
});

function EventsPage() {
  const { items, total } = Route.useLoaderData();
  const { search, kind, sort, offset } = Route.useLoaderDeps();
  const navigate = useNavigate();
  const router = useRouter();
  const set = (values) => navigate({ to: ".", replace: true, search: (current) => ({ ...current, debut: undefined, ...values }) });
  const suspend = useMutation({
    mutationFn: (data) => setEventSuspended({ data }),
    onSuccess: (_result, { suspended }) => {
      toast.success(suspended ? "Page bloquée : le public ne la voit plus." : "Page de nouveau visible.");
      return router.invalidate();
    },
    onError: () => toast.error("L'opération a échoué. Réessayez."),
  });

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <SearchBox key={search ? "plein" : "vide"} value={search} onChange={(q) => set({ q: q || undefined })} placeholder="Événement, organisateur ou lieu" />
        <SortBox
          value={sort}
          onChange={(tri) => set({ tri })}
          options={[
            { id: "recents", label: "Les plus récents" },
            { id: "gains", label: "Qui rapportent le plus" },
            { id: "ventes", label: "Meilleures ventes" },
            { id: "visites", label: "Les plus vus" },
            { id: "billets", label: "Le plus de billets" },
          ]}
        />
        <ExportButton
          run={async () =>
            downloadCsv(
              "xewle-evenements",
              [
                ["Événement", (row) => row.names],
                ["Genre", (row) => eventKindLabel(row.kind)],
                ["Organisateur", (row) => row.host],
                ["Date", (row) => row.event_date],
                ["Lieu", (row) => row.venue_address],
                ["Visites", (row) => row.visits],
                ["Billets", (row) => row.tickets],
                ["Entrés", (row) => row.used],
                ["Réponses", (row) => row.rsvps],
                ["Ventes FCFA", (row) => row.sales],
                ["Gains Xéwlé FCFA", (row) => row.earned],
              ],
              await loadAll((start) => getEvents({ data: { search, kind, sort, offset: start } }), PAGE_SIZE),
            )
          }
        />
      </div>
      <Chips
        label="Genre"
        value={kind}
        onChange={(genre) => set({ genre: genre || undefined })}
        options={[{ id: "", label: "Tous" }, ...Object.entries(KIND_LABELS).map(([id, label]) => ({ id, label })), { id: "suspendu", label: "Bloqués" }]}
      />
      <p className="text-[13px] text-plum/70" aria-live="polite">
        {total} événement{total > 1 ? "s" : ""}, sans les pages d'exemple
      </p>

      {items.length ? (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {items.map((event, index) => (
            <li key={event.id} className="surface-card rise rounded-3xl p-5 text-plum" style={{ "--i": Math.min(index, 10) }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] text-plum/65">
                    {eventKindLabel(event.kind)} · {eventTypeLabel(event.event_type)}
                  </p>
                  <p className="mt-0.5 truncate font-display text-xl leading-tight">{event.names}</p>
                  <p className="mt-1 truncate text-[13px] text-plum/70">{event.host}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium ${
                    event.suspended ? "bg-rose-100 text-rose-800" : event.published ? "bg-emerald-50 text-emerald-800" : "bg-plum/[0.07]"
                  }`}
                >
                  {event.suspended ? "Bloqué" : event.published ? "En ligne" : "Brouillon"}
                </span>
              </div>
              <p className="mt-2 text-[12px] text-plum/70">
                {[formatEventDate(event.event_date), event.venue_address].filter(Boolean).join(" · ")}
              </p>
              <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
                {[
                  ["Visites", event.visits],
                  event.kind === "billetterie" ? ["Billets", event.tickets] : ["Réponses", event.rsvps],
                  ["Ventes", formatAmount(event.sales)],
                  ["Gains", formatAmount(event.earned)],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-plum/[0.04] px-1 py-2.5">
                    <dd className="truncate text-[13px] font-medium tabular-nums">{value}</dd>
                    <dt className="text-[12px] text-plum/65">{label}</dt>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/evenements/$eventId" params={{ eventId: event.id }} className="btn-plum inline-flex h-11 items-center gap-2 rounded-full bg-plum px-4 text-[13px] font-medium text-ivory">
                  <SlidersHorizontal className="size-4" /> Gérer
                </Link>
                <a href={`/e/${event.slug}`} target="_blank" rel="noreferrer" className="btn-glass inline-flex h-11 items-center gap-2 rounded-full border border-plum/15 px-4 text-[13px]">
                  <ExternalLink className="size-4" /> Voir
                </a>
                <button
                  type="button"
                  disabled={suspend.isPending}
                  onClick={() => suspend.mutate({ id: event.id, suspended: !event.suspended })}
                  className="btn-glass inline-flex h-11 items-center gap-2 rounded-full border border-plum/15 px-4 text-[13px] text-rose-800 disabled:opacity-50"
                >
                  {event.suspended ? <RotateCcw className="size-4" /> : <EyeOff className="size-4" />}
                  {event.suspended ? "Débloquer" : "Bloquer"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Aucun événement ne correspond.</Empty>
      )}
      <Pager total={total} offset={offset} size={PAGE_SIZE} onChange={(debut) => set({ debut: debut || undefined })} />
    </>
  );
}
