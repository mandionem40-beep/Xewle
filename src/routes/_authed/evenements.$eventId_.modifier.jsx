import { createFileRoute, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { getMyEvent, updateEvent } from "@/lib/server-fns";
import EventForm from "@/components/event/EventForm";

export const Route = createFileRoute("/_authed/evenements/$eventId_/modifier")({
  loader: async ({ params }) => {
    const event = await getMyEvent({ data: { id: params.eventId } });
    if (!event) throw notFound();
    return event;
  },
  component: EditEventPage,
});

function EditEventPage() {
  const event = Route.useLoaderData();
  const navigate = useNavigate();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (payload) => updateEvent({ data: { id: event.id, data: payload } }),
    onSuccess: async () => {
      await router.invalidate();
      navigate({ to: "/evenements/$eventId", params: { eventId: event.id } });
    },
    onError: () => toast.error("Les modifications n'ont pas été enregistrées. Réessayez."),
  });

  return (
    <div className="mx-auto max-w-2xl">
      <button
        type="button"
        onClick={() => navigate({ to: "/evenements/$eventId", params: { eventId: event.id } })}
        className="mb-5 inline-flex items-center gap-1.5 text-[12px] text-plum/50 transition hover:text-plum"
      >
        <ArrowLeft className="size-3.5" />
        Retour au tableau de bord
      </button>

      <p className="eyebrow text-gold">Modifier</p>
      <h1 className="mt-2 font-display text-3xl text-plum">{event.names}</h1>

      <div className="mt-7">
        <EventForm
          initial={event}
          onSubmit={(payload) => mutation.mutate(payload)}
          submitting={mutation.isPending}
          submitLabel="Enregistrer les modifications"
        />
      </div>
    </div>
  );
}