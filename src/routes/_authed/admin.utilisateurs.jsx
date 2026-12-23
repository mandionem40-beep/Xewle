import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { Ban, Crown, Mail, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Empty } from "@/components/admin/charts";
import { Chips, ExportButton, Pager, SearchBox, SortBox, loadAll } from "@/components/admin/ListTools";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { adminOnly } from "@/lib/admin-guard";
import { downloadCsv } from "@/lib/csv";
import { formatAmount } from "@/lib/event-utils";
import { getUsers, PAGE_SIZE, setUserPro, setUserSuspended } from "@/lib/pilot-fns";
import { planLabel } from "@/lib/plans";

const PLANS = ["", "decouverte", "pack", "pro", "suspendu"];
const SORTS = ["recents", "activite", "gains", "ventes", "evenements"];

export const Route = createFileRoute("/_authed/admin/utilisateurs")({
  beforeLoad: adminOnly,
  validateSearch: (search) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : undefined,
    formule: PLANS.includes(search.formule) ? search.formule : undefined,
    tri: SORTS.includes(search.tri) ? search.tri : undefined,
    debut: Number(search.debut) > 0 ? Math.floor(Number(search.debut)) : undefined,
  }),
  loaderDeps: ({ search }) => ({ search: search.q ?? "", plan: search.formule ?? "", sort: search.tri ?? "recents", offset: search.debut ?? 0 }),
  loader: ({ deps }) => getUsers({ data: deps }),
  component: UsersPage,
});

const day = (value) => (value ? new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "jamais");

function UsersPage() {
  const { items, total } = Route.useLoaderData();
  const { search, plan, sort, offset } = Route.useLoaderDeps();
  const navigate = useNavigate();
  const router = useRouter();
  const [confirm, setConfirm] = useState(null);
  const set = (values) => navigate({ to: ".", replace: true, search: (current) => ({ ...current, debut: undefined, ...values }) });

  const settle = (message) => ({
    onSuccess: () => {
      toast.success(message);
      return router.invalidate();
    },
    onError: (issue) => toast.error(issue?.message || "L'opération a échoué. Réessayez."),
  });
  const suspend = useMutation({ mutationFn: (data) => setUserSuspended({ data }) });
  const pro = useMutation({ mutationFn: (data) => setUserPro({ data }) });
  const busy = suspend.isPending || pro.isPending;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <SearchBox key={search ? "plein" : "vide"} value={search} onChange={(q) => set({ q: q || undefined })} placeholder="Nom ou e-mail" />
        <SortBox
          value={sort}
          onChange={(tri) => set({ tri })}
          options={[
            { id: "recents", label: "Les plus récents" },
            { id: "activite", label: "Dernière connexion" },
            { id: "gains", label: "Qui rapportent le plus" },
            { id: "ventes", label: "Meilleures ventes" },
            { id: "evenements", label: "Le plus d'événements" },
          ]}
        />
        <ExportButton
          run={async () =>
            downloadCsv(
              "xewle-utilisateurs",
              [
                ["Nom", (row) => row.full_name],
                ["E-mail", (row) => row.email],
                ["Formule", (row) => planLabel(row.plan)],
                ["Inscrit le", (row) => day(row.created_date)],
                ["Dernière connexion", (row) => day(row.last_sign_in_at)],
                ["Événements", (row) => row.events],
                ["Ventes FCFA", (row) => row.sales],
                ["Gains Xéwlé FCFA", (row) => row.earned],
                ["Retiré FCFA", (row) => row.withdrawn],
                ["Suspendu", (row) => (row.suspended ? "oui" : "non")],
              ],
              await loadAll((start) => getUsers({ data: { search, plan, sort, offset: start } }), PAGE_SIZE),
            )
          }
        />
      </div>
      <Chips
        label="Formule"
        value={plan}
        onChange={(formule) => set({ formule: formule || undefined })}
        options={[
          { id: "", label: "Tous" },
          { id: "decouverte", label: "Gratuit" },
          { id: "pack", label: "Pack" },
          { id: "pro", label: "Pro" },
          { id: "suspendu", label: "Suspendus" },
        ]}
      />
      <p className="text-[13px] text-plum/70" aria-live="polite">
        {total} compte{total > 1 ? "s" : ""}
      </p>

      {items.length ? (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {items.map((user, index) => {
            const name = user.full_name || user.email;
            return (
              <li key={user.id} className={`surface-card rise rounded-3xl p-5 text-plum ${user.suspended ? "opacity-80" : ""}`} style={{ "--i": Math.min(index, 10) }}>
                <div className="flex items-start gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-plum font-display text-xl uppercase text-gold-soft">{name[0]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg leading-tight">{name}</p>
                    <p className="truncate text-[13px] text-plum/70">{user.email}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium ${
                      user.suspended ? "bg-rose-100 text-rose-800" : user.role === "admin" ? "bg-plum text-ivory" : user.plan === "decouverte" ? "bg-plum/[0.07]" : "bg-gold/40"
                    }`}
                  >
                    {user.suspended ? "Suspendu" : user.role === "admin" ? "Admin" : user.plan === "decouverte" ? "Gratuit" : planLabel(user.plan)}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Événements", user.events],
                    ["Ventes", formatAmount(user.sales)],
                    ["Mes gains", formatAmount(user.earned)],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-plum/[0.04] px-1 py-2.5">
                      <dd className="truncate text-[14px] font-medium tabular-nums">{value}</dd>
                      <dt className="text-[12px] text-plum/65">{label}</dt>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-[12px] leading-relaxed text-plum/70">
                  Inscrit le {day(user.created_date)} · Dernière connexion : {day(user.last_sign_in_at)}
                  {user.withdrawn ? ` · A retiré ${formatAmount(user.withdrawn)}` : ""}
                  {user.plan === "pro" && user.pro_until ? ` · Pro jusqu'au ${day(user.pro_until)}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`mailto:${user.email}`} className="btn-glass inline-flex h-11 items-center gap-2 rounded-full border border-plum/15 px-4 text-[13px]">
                    <Mail className="size-4" /> Écrire
                  </a>
                  {user.role === "admin" ? null : (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          user.plan === "pro"
                            ? setConfirm({ user, action: "pro" })
                            : pro.mutate({ id: user.id, active: true }, settle(`Pro offert à ${name} pour 30 jours.`))
                        }
                        className="btn-glass inline-flex h-11 items-center gap-2 rounded-full border border-plum/15 px-4 text-[13px] disabled:opacity-50"
                      >
                        <Crown className="size-4" /> {user.plan === "pro" ? "Retirer Pro" : "Offrir Pro 30 jours"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          user.suspended ? suspend.mutate({ id: user.id, suspended: false }, settle(`${name} est réactivé.`)) : setConfirm({ user, action: "suspend" })
                        }
                        className="btn-glass inline-flex h-11 items-center gap-2 rounded-full border border-plum/15 px-4 text-[13px] text-rose-800 disabled:opacity-50"
                      >
                        {user.suspended ? <RotateCcw className="size-4" /> : <Ban className="size-4" />}
                        {user.suspended ? "Réactiver" : "Suspendre"}
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>Aucun compte ne correspond.</Empty>
      )}
      <Pager total={total} offset={offset} size={PAGE_SIZE} onChange={(debut) => set({ debut: debut || undefined })} />

      <AlertDialog open={Boolean(confirm)} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm?.action === "pro" ? "Retirer la formule Pro de" : "Suspendre"} {confirm?.user.full_name || confirm?.user.email} ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.action === "pro"
                ? "La formule s'arrête tout de suite. Si cette personne l'a payée, pensez à la rembourser."
                : "Ce compte ne pourra plus entrer et toutes ses pages disparaîtront du public. Les billets déjà vendus restent scannables, et vous pourrez le réactiver."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                confirm.action === "pro"
                  ? pro.mutate({ id: confirm.user.id, active: false }, settle("Formule Pro retirée."))
                  : suspend.mutate({ id: confirm.user.id, suspended: true }, settle("Compte suspendu."))
              }
            >
              {confirm?.action === "pro" ? "Retirer" : "Suspendre"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
