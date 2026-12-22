import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { settlePledge } from "@/lib/server-fns";
import { waLink } from "@/lib/whatsapp";

export default function PledgeList({ event, pledges }) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: (payload) => settlePledge({ data: payload }),
    onSuccess: () => router.invalidate(),
    onError: () => toast.error("L'opération a échoué. Réessayez."),
  });
  const message = (pledge) =>
    `Bonjour ${pledge.name}, merci pour votre soutien à « ${event.names} » (${pledge.label} : ${pledge.quantity}${pledge.unit ? ` ${pledge.unit}` : ""}). Comment pouvons-nous récupérer votre don ?`;

  return (
    <section className="surface-card rounded-3xl p-5">
      <h2 className="font-display text-xl text-plum">Dons en nature</h2>
      {pledges.length ? (
        <ul className="mt-3 divide-y divide-plum/10">
          {pledges.map((pledge) => (
            <li key={pledge.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] text-plum">
                  {pledge.label} · {pledge.quantity} {pledge.unit}
                </p>
                <p className="truncate text-[12px] text-plum/60">
                  {pledge.name} · {pledge.phone}
                </p>
              </div>
              {pledge.status === "recu" ? (
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-700">Reçu</span>
              ) : pledge.status === "annule" ? (
                <span className="rounded-full bg-plum/10 px-2.5 py-1 text-[11px] text-plum/60">Annulé</span>
              ) : (
                <div className="flex shrink-0 gap-1.5">
                  <a
                    href={waLink(message(pledge), pledge.phone)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Écrire à ${pledge.name} sur WhatsApp`}
                    className="btn-glass grid size-10 place-items-center rounded-full border border-plum/15 text-plum"
                  >
                    <MessageCircle className="size-4" />
                  </a>
                  <button
                    type="button"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate({ id: pledge.id, status: "recu" })}
                    aria-label="Marquer comme reçu"
                    className="btn-plum grid size-10 place-items-center rounded-full text-ivory"
                  >
                    <Check className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate({ id: pledge.id, status: "annule" })}
                    aria-label="Annuler la promesse"
                    className="btn-glass grid size-10 place-items-center rounded-full border border-plum/15 text-plum"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-[13px] leading-relaxed text-plum/60">
          Aucune promesse pour l'instant. Partagez votre lien : chacun peut dire ce qu'il apporte.
        </p>
      )}
    </section>
  );
}
