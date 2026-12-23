import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { decidePlan } from "@/lib/admin-fns";
import { formatAmount } from "@/lib/event-utils";
import { planLabel } from "@/lib/plans";

export default function PlanRequests({ requests }) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: (payload) => decidePlan({ data: payload }),
    onSuccess: (_result, { accept }) => {
      toast.success(accept ? "Formule activée." : "Demande refusée.");
      router.invalidate();
    },
    onError: () => toast.error("L'opération a échoué. Réessayez."),
  });

  if (!requests?.length) {
    return <p className="rounded-2xl bg-plum/[0.04] px-4 py-6 text-center text-[13px] text-plum/65">Aucune demande en attente.</p>;
  }

  return (
    <ul className="space-y-3">
      {requests.map((item) => (
        <li key={item.id} className="surface-card rounded-3xl p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-lg text-plum">{planLabel(item.plan)}</p>
            <p className="shrink-0 font-display text-lg text-plum">{formatAmount(item.price)}</p>
          </div>
          <p className="mt-1 break-words text-[12px] text-plum/65">
            {item.organizer}
            {item.event ? ` · ${item.event}` : ""}
          </p>
          <p className="mt-1 text-[12px] text-plum/65">Référence {item.reference}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ id: item.id, accept: true })}
              className="btn-plum h-11 rounded-full text-[13px] font-medium text-ivory disabled:opacity-60"
            >
              Paiement reçu
            </button>
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ id: item.id, accept: false })}
              className="btn-glass h-11 rounded-full border border-plum/15 text-[13px] text-plum disabled:opacity-60"
            >
              Refuser
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
