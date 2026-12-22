import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { createEvent } from "@/lib/server-fns";
import EventForm from "@/components/event/EventForm";

export const Route = createFileRoute("/_authed/evenements/nouveau")({
  head: () => ({ meta: [{ title: "Nouvel événement · Xewlé" }] }),
  component: NewEventPage,
});

function NewEventPage() {
  const navigate = useNavigate();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (payload) => createEvent({ data: payload }),
    onSuccess: async (result) => {
      await router.invalidate();
      navigate({ to: "/evenements/$eventId", params: { eventId: result.id } });
    },
    onError: () => toast.error("L'événement n'a pas pu être créé. Vos informations sont toujours là : réessayez."),
  });

  return (
    <div className="mx-auto max-w-2xl">
      <button
        type="button"
        onClick={() => navigate({ to: "/dashboard" })}
        className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-plum/50 transition hover:text-plum"
      >
        <ArrowLeft className="size-3.5" />
        Mes événements
      </button>

      <p className="eyebrow text-gold">Nouvel événement</p>
      <h1 className="mt-2 font-display text-3xl text-plum">Créons votre page</h1>
      <p className="mt-1.5 text-[13px] text-plum/55">
        Renseignez l'essentiel, vous pourrez tout modifier plus tard.
      </p>

      <div className="mt-7">
        <EventForm
          onSubmit={(payload) => mutation.mutate(payload)}
          submitting={mutation.isPending}
          submitLabel="Créer ma page"
        />
      </div>
    </div>
  );
}