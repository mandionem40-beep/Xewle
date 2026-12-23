import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Copy, MessageCircle, RefreshCw, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { copyText } from "@/lib/clipboard";
import { addAgent, setAgentActive } from "@/lib/gate-fns";
import { SCAN_RESULTS } from "@/lib/scan-results";
import { waLink } from "@/lib/whatsapp";

const formatTime = (value) =>
  new Date(value).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const total = (agents, field) => agents.reduce((sum, agent) => sum + agent[field], 0);

function AgentRow({ agent, origin, eventName, selected, onSelect, toggle }) {
  const link = agent.token ? `${origin}/entree/${agent.token}` : "";
  const message = `Bonjour ${agent.name}, voici votre lien pour contrôler les billets de « ${eventName} » : ${link}\nOuvrez-le sur votre téléphone et appuyez sur « Scanner un billet ». Vert : la personne entre. Rouge : elle n'entre pas. Ce lien est personnel.`;

  return (
    <li className={`rounded-2xl border p-4 ${agent.active ? "border-plum/10" : "border-plum/10 bg-plum/[0.03]"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-lg text-plum">{agent.name}</p>
          <p className="text-[12px] text-plum/65">
            {agent.active ? "" : "Lien désactivé · "}
            {agent.last_scan ? `Dernier scan : ${formatTime(agent.last_scan)}` : "Aucun scan pour l'instant"}
          </p>
        </div>
        <div className="flex shrink-0 gap-2 text-center">
          <p className="min-w-16 rounded-xl bg-emerald-50 px-2 py-1.5 text-emerald-800">
            <span className="block font-display text-xl leading-none">{agent.accepted}</span>
            <span className="text-[11px]">entrés</span>
          </p>
          <button
            type="button"
            aria-pressed={selected}
            disabled={!agent.refused}
            onClick={onSelect}
            className={`min-w-16 rounded-xl px-2 py-1.5 text-rose-800 ${selected ? "bg-rose-200" : "bg-rose-50"}`}
          >
            <span className="block font-display text-xl leading-none">{agent.refused}</span>
            <span className="text-[11px]">refusés</span>
          </button>
        </div>
      </div>

      {agent.token ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {agent.active ? (
            <>
              <a
                href={waLink(message, agent.phone)}
                target="_blank"
                rel="noreferrer"
                className="btn-plum inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-plum px-4 text-[13px] font-medium text-ivory"
              >
                <MessageCircle className="size-4" /> Envoyer
              </a>
              <button
                type="button"
                onClick={() => copyText(link, `Lien de ${agent.name} copié`)}
                aria-label={`Copier le lien de ${agent.name}`}
                className="btn-glass grid size-11 place-items-center rounded-full border border-plum/15 text-plum"
              >
                <Copy className="size-4" />
              </button>
            </>
          ) : null}
          <button
            type="button"
            disabled={toggle.isPending}
            onClick={() => toggle.mutate({ id: agent.id, active: !agent.active })}
            className="btn-glass h-11 rounded-full border border-plum/15 px-4 text-[13px] text-plum disabled:opacity-50"
          >
            {agent.active ? "Désactiver" : "Réactiver"}
          </button>
        </div>
      ) : null}
    </li>
  );
}

export default function GatePanel({ event, gate }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [origin, setOrigin] = useState("");
  const [selected, setSelected] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => setOrigin(window.location.origin), []);

  const add = useMutation({
    mutationFn: () => addAgent({ data: { event_id: event.id, name: name.trim(), phone: phone.trim() } }),
    onSuccess: () => {
      toast.success(`${name.trim()} est prêt. Envoyez-lui son lien.`);
      setName("");
      setPhone("");
      return router.invalidate();
    },
    onError: (issue) => toast.error(/agents/.test(issue?.message) ? issue.message : "L'ajout a échoué. Réessayez."),
  });
  const toggle = useMutation({
    mutationFn: (data) => setAgentActive({ data }),
    onSuccess: () => router.invalidate(),
    onError: () => toast.error("Le changement a échoué. Réessayez."),
  });

  const refresh = async () => {
    setRefreshing(true);
    await router.invalidate();
    setRefreshing(false);
  };

  const { agents, refused } = gate;
  const shown = selected ? refused.filter((scan) => scan.agent_id === selected) : refused;

  return (
    <section className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-plum">Agents à l'entrée</h2>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="btn-glass inline-flex h-10 items-center gap-1.5 rounded-full border border-plum/15 px-3.5 text-[12px] text-plum"
        >
          <RefreshCw className={`size-3.5 ${refreshing ? "animate-spin" : ""}`} /> Actualiser
        </button>
      </div>
      <p className="mt-1 text-[13px] leading-relaxed text-plum/70">
        Chaque agent a son propre lien. Il scanne les billets, sans compte, et ne voit ni vos ventes ni vos recettes.
      </p>

      {agents.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-800">
            <p className="font-display text-3xl">{total(agents, "accepted")}</p>
            <p className="text-[12px]">personnes entrées</p>
          </div>
          <div className="rounded-2xl bg-rose-50 p-3 text-rose-800">
            <p className="font-display text-3xl">{total(agents, "refused")}</p>
            <p className="text-[12px]">billets refusés</p>
          </div>
        </div>
      ) : null}

      <form
        onSubmit={(submitEvent) => {
          submitEvent.preventDefault();
          if (name.trim()) add.mutate();
        }}
        className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
      >
        <Input
          aria-label="Nom de l'agent"
          value={name}
          onChange={(changeEvent) => setName(changeEvent.target.value)}
          placeholder="Nom de l'agent"
          maxLength={60}
          className="h-11 border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/40"
        />
        <Input
          aria-label="WhatsApp de l'agent, facultatif"
          type="tel"
          value={phone}
          onChange={(changeEvent) => setPhone(changeEvent.target.value)}
          placeholder="WhatsApp (facultatif)"
          maxLength={40}
          className="h-11 border-plum/15 bg-ivory/40 text-plum placeholder:text-plum/40"
        />
        <button
          type="submit"
          disabled={add.isPending || !name.trim()}
          className="btn-plum inline-flex h-11 items-center justify-center gap-2 rounded-full bg-plum px-5 text-[13px] font-medium text-ivory disabled:opacity-50"
        >
          <UserPlus className="size-4" /> Ajouter
        </button>
      </form>

      {agents.length ? (
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {agents.map((agent) => (
            <AgentRow
              key={agent.id}
              agent={agent}
              origin={origin}
              eventName={event.names}
              selected={selected === agent.id}
              onSelect={() => setSelected((current) => (current === agent.id ? "" : agent.id))}
              toggle={toggle}
            />
          ))}
        </ul>
      ) : null}

      {refused.length ? (
        <div className="mt-5">
          <h3 className="font-display text-lg text-plum">
            Refusés{selected ? ` par ${agents.find((agent) => agent.id === selected)?.name}` : ""}
          </h3>
          <ul className="mt-2 max-h-96 divide-y divide-plum/10 overflow-y-auto">
            {shown.map((scan) => (
              <li key={scan.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[14px] text-plum">{scan.holder || scan.code}</p>
                  <p className="text-[12px] text-plum/65">
                    {formatTime(scan.created_date)} · {scan.agent_name}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-[12px] text-rose-800">
                  {SCAN_RESULTS[scan.result]?.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
