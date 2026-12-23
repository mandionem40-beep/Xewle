import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, LoaderCircle as Loader2 } from "lucide-react";
import { setGiftStatus } from "@/lib/server-fns";
import { formatAmount, formatShortDate } from "@/lib/event-utils";

const METHOD_LABELS = {
  en_ligne: "En ligne",
  wave: "Wave",
  orange_money: "Orange Money",
  especes: "Espèces",
};

export default function GiftList({ gifts, support = false }) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: (payload) => setGiftStatus({ data: payload }),
    onSuccess: () => router.invalidate(),
  });

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-plum">{support ? "Dons en argent" : "Cadeaux"}</h2>
        <span className="text-[11px] uppercase tracking-[0.14em] text-plum/35">
          {gifts.length} annoncé{gifts.length > 1 ? "s" : ""}
        </span>
      </div>

      {gifts.length ? (
        <ul className="mt-4 divide-y divide-plum/10">
          {gifts.map((gift) => (
            <li key={gift.id} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-plum">{gift.sender_name}</p>
                  <p className="mt-0.5 text-[11px] text-plum/45">
                    {METHOD_LABELS[gift.method] ?? "Autre"} ·{" "}
                    {formatShortDate(gift.created_date?.slice(0, 10))}
                  </p>
                  {gift.message ? (
                    <p className="mt-1 text-[12px] leading-relaxed text-plum/55">{gift.message}</p>
                  ) : null}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-lg text-plum">{formatAmount(gift.amount)}</p>
                  {gift.status === "recu" ? (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-green-700">
                      <Check className="size-2.5" /> Reçu
                    </span>
                  ) : gift.status === "annule" ? (
                    <span className="mt-1 inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[11px] text-rose-700">Non reçu</span>
                  ) : gift.collected_by === "plateforme" ? (
                    <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] text-amber-800">Paiement non terminé</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => mutation.mutate({ id: gift.id, status: "recu" })}
                      disabled={mutation.isPending}
                      className="mt-1 inline-flex items-center gap-1 rounded-full border border-plum/15 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-plum/60 transition hover:border-plum/40 hover:text-plum"
                    >
                      {mutation.isPending ? <Loader2 className="size-2.5 animate-spin" /> : null}
                      Marquer reçu
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 pb-4 text-center text-[12px] leading-relaxed text-plum/45">
          {support
            ? "Aucun don pour l'instant. Partagez votre lien pour lancer la collecte."
            : "Aucun cadeau pour l'instant. Vos invités peuvent en envoyer depuis la page du faire-part."}
        </p>
      )}

      <p className="mt-4 rounded-xl bg-gold/10 px-3 py-2 text-[10px] leading-relaxed text-plum/50">
        Les paiements en ligne s'ajoutent tout seuls à votre solde. Pour des espèces, appuyez sur « Marquer reçu ».
      </p>
    </div>
  );
}