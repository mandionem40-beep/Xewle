import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { BookOpen, Trash2 } from "lucide-react";
import { deleteMessage } from "@/lib/server-fns";
import { formatShortDate } from "@/lib/event-utils";

export default function GuestbookList({ messages }) {
  const router = useRouter();
  const mutation = useMutation({
    mutationFn: (id) => deleteMessage({ data: { id } }),
    onSuccess: () => router.invalidate(),
    onError: () => toast.error("Le message n'a pas pu être supprimé. Réessayez."),
  });

  return (
    <div className="surface-card rounded-3xl p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-plum">Livre d'or</h2>
        <BookOpen className="size-4 text-gold" />
      </div>

      {messages?.length ? (
        <ul className="mt-4 divide-y divide-plum/10">
          {messages.map((entry) => (
            <li key={entry.id} className="flex gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <p className="text-[13px] font-medium text-plum">{entry.name}</p>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-plum/35">
                    {formatShortDate(entry.created_date?.slice(0, 10))}
                  </p>
                </div>
                <p className="mt-1 whitespace-pre-line text-[12px] leading-relaxed text-plum/60">
                  {entry.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => mutation.mutate(entry.id)}
                disabled={mutation.isPending}
                title="Supprimer ce message"
                className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-plum/10 text-plum/40 transition hover:border-destructive/40 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 pb-2 text-[12px] leading-relaxed text-plum/45">
          Aucun message pour l'instant. Vos invités peuvent en laisser un depuis la page du
          faire-part.
        </p>
      )}
    </div>
  );
}