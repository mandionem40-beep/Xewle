import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Eye,
  Gift,
  MapPin,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { deleteEvent, getEventDashboard } from "@/lib/server-fns";
import { eventKindLabel, eventTypeLabel, formatAmount, formatEventDate } from "@/lib/event-utils";
import StatTile from "@/components/dashboard/StatTile";
import SharePanel from "@/components/dashboard/SharePanel";
import VisitsChart from "@/components/dashboard/VisitsChart";
import RsvpList from "@/components/dashboard/RsvpList";
import GiftList from "@/components/dashboard/GiftList";
import TopContributors from "@/components/dashboard/TopContributors";
import FundProgressCard from "@/components/dashboard/FundProgressCard";
import GuestMessages from "@/components/dashboard/GuestMessages";
import GuestbookList from "@/components/dashboard/GuestbookList";
import PledgeList from "@/components/dashboard/PledgeList";
import PlanStatus from "@/components/dashboard/PlanStatus";
import TicketStats from "@/components/dashboard/TicketStats";
import GatePanel from "@/components/dashboard/GatePanel";
import TicketList from "@/components/dashboard/TicketList";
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

export const Route = createFileRoute("/_authed/evenements/$eventId")({
  loader: async ({ params }) => {
    const data = await getEventDashboard({ data: { id: params.eventId } });
    if (!data) throw notFound();
    return data;
  },
  component: EventDashboardPage,
});

function EventDashboardPage() {
  const { event, rsvps, gifts, tickets, messages, stats, plan, pledges, gate } = Route.useLoaderData();
  const navigate = useNavigate();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const isTicketing = event.kind === "billetterie";
  const isSupport = event.kind === "soutien";

  const remove = useMutation({
    mutationFn: () => deleteEvent({ data: { id: event.id } }),
    onSuccess: async () => {
      await router.invalidate();
      navigate({ to: "/dashboard" });
    },
    onError: (issue) =>
      toast.error(/paiements/.test(issue?.message) ? issue.message : "La suppression a échoué. Réessayez."),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/dashboard" })}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-plum/15 text-plum/50 transition hover:border-plum/40 hover:text-plum"
        >
          <ArrowLeft className="size-4" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="eyebrow text-gold">
            {eventKindLabel(event.kind)} · {eventTypeLabel(event.event_type)}
          </p>
          <h1 className="mt-1.5 truncate font-display text-2xl text-plum sm:text-3xl">
            {event.names}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-plum/50">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5 text-gold" />
              {formatEventDate(event.event_date)}
            </span>
            {event.venue_name ? (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-gold" />
                {event.venue_name}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 gap-1.5">
          <Link
            to="/evenements/$eventId/modifier"
            params={{ eventId: event.id }}
            className="btn-glass grid size-11 place-items-center rounded-full border border-plum/10 text-plum/60 transition hover:border-plum/40 hover:text-plum"
            title="Modifier"
          >
            <Pencil className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="btn-glass grid size-11 place-items-center rounded-full border border-plum/10 text-plum/60 transition hover:border-destructive/40 hover:text-destructive"
            title="Supprimer"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <SharePanel event={event} />
      <PlanStatus plan={plan} />

      {isTicketing ? (
        <TicketStats stats={stats} />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatTile icon={Eye} label="Consultations" value={stats.visits} hint="Vues de la page" />
          <StatTile
            icon={UserCheck}
            label={isSupport ? "Viennent aider" : "Présents"}
            value={stats.present}
            hint={`${stats.attendanceRate} % de présence`}
          />
          <StatTile icon={UserX} label="Absents" value={stats.absent} hint="Réponses négatives" />
          <StatTile icon={Clock} label="Peut-être" value={stats.pending} hint="Réponses à confirmer" />
          <StatTile
            icon={Users}
            label="Personnes attendues"
            value={stats.guests}
            hint="Présents et accompagnants"
          />
          <StatTile
            icon={Gift}
            label={isSupport ? "Dons reçus" : "Cadeaux reçus"}
            value={stats.giftsReceived}
            format={formatAmount}
            hint={
              stats.giftsPending > 0
                ? `${formatAmount(stats.giftsPending)} non terminés`
                : "Paiements en ligne reçus"
            }
          />
        </div>
      )}

      <VisitsChart data={stats.visitsByDay} />

      {isTicketing ? (
        <>
          {gate ? <GatePanel event={event} gate={gate} /> : null}
          <TicketList tickets={tickets} />
        </>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <FundProgressCard
              eventId={event.id}
              goal={stats.fundGoal}
              label={event.fund_goal_label}
              collected={stats.giftsReceived}
            />
            <TopContributors contributors={stats.topContributors} />
          </div>

          {isSupport ? <PledgeList event={event} pledges={pledges} /> : null}

          <GuestMessages event={event} rsvps={rsvps} />

          <div className="grid gap-4 lg:grid-cols-2">
            <RsvpList rsvps={rsvps} />
            <GiftList gifts={gifts} support={isSupport} />
          </div>
        </>
      )}

      <GuestbookList messages={messages} />

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Supprimer {isTicketing ? "cette billetterie" : isSupport ? "cet appel à soutien" : "ce faire-part"} ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Le lien ne fonctionnera plus et les {isTicketing ? "tickets" : isSupport ? "réponses et dons" : "réponses et cadeaux"}{" "}
              enregistrés seront perdus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => remove.mutate()}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}