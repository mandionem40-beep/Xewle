import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import ActivityFeed from "@/components/admin/ActivityFeed";
import { Card } from "@/components/admin/charts";
import { Chips } from "@/components/admin/ListTools";
import { adminOnly } from "@/lib/admin-guard";
import { getActivity } from "@/lib/pilot-fns";

const SIZE = 40;
const OPTIONS = [
  { id: "", label: "Tout" },
  { id: "inscription", label: "Inscriptions" },
  { id: "evenement", label: "Événements" },
  { id: "paiement", label: "Paiements" },
  { id: "demande", label: "Demandes de retrait" },
  { id: "sortie", label: "Argent envoyé" },
  { id: "reponse", label: "Réponses" },
  { id: "entree", label: "Contrôles d'entrée" },
];

export const Route = createFileRoute("/_authed/admin/activite")({
  beforeLoad: adminOnly,
  validateSearch: (search) => ({ type: OPTIONS.some((item) => item.id && item.id === search.type) ? search.type : undefined }),
  loaderDeps: ({ search }) => ({ type: search.type ?? "" }),
  loader: ({ deps }) => getActivity({ data: { type: deps.type, limit: SIZE } }),
  component: ActivityPage,
});

function ActivityPage() {
  const first = Route.useLoaderData();
  const { type } = Route.useLoaderDeps();
  const navigate = useNavigate();
  const [older, setOlder] = useState([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    setOlder([]);
    setDone(false);
  }, [first]);
  const items = [...first, ...older];

  const more = async () => {
    setBusy(true);
    try {
      const next = await getActivity({ data: { type, before: items.at(-1).at, limit: SIZE } });
      setOlder([...older, ...next]);
      setDone(next.length < SIZE);
    } catch {
      toast.error("Le chargement a échoué. Réessayez.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Chips label="Type d'activité" value={type} options={OPTIONS} onChange={(value) => navigate({ to: ".", replace: true, search: (current) => ({ ...current, type: value || undefined }) })} />
      <Card title="Tout ce qui se passe" hint="Du plus récent au plus ancien, mis à jour chaque minute">
        <ActivityFeed items={items} />
        {items.length >= SIZE && !done ? (
          <button type="button" disabled={busy} onClick={more} className="btn-glass mt-4 h-11 w-full rounded-full border border-plum/15 text-[13px] disabled:opacity-60">
            {busy ? "Chargement…" : "Voir plus ancien"}
          </button>
        ) : null}
      </Card>
    </>
  );
}
