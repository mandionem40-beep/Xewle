import { useEffect } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPublicEvent, recordVisit } from "@/lib/server-fns";
import { formatEventDate, isPastDate } from "@/lib/event-utils";
import { themeStyle } from "@/lib/themes";
import InvitationLangProvider from "@/components/event/InvitationLangProvider";
import InvitationHero from "@/components/event/InvitationHero";
import EventStory from "@/components/event/EventStory";
import EventProgram from "@/components/event/EventProgram";
import EventGallery from "@/components/event/EventGallery";
import EventSponsors from "@/components/event/EventSponsors";
import EventLocation from "@/components/event/EventLocation";
import EventPracticalInfo from "@/components/event/EventPracticalInfo";
import NeedsSection from "@/components/event/NeedsSection";
import RsvpCard from "@/components/event/RsvpCard";
import TicketSection from "@/components/event/TicketSection";
import EventThanks from "@/components/event/EventThanks";
import GiftSection from "@/components/event/GiftSection";
import Guestbook from "@/components/event/Guestbook";
import EventActionBar from "@/components/event/EventActionBar";
import InvitationFooter from "@/components/event/InvitationFooter";
import ExampleCta from "@/components/event/ExampleCta";
import ExampleBackLink from "@/components/event/ExampleBackLink";
import { isExampleSlug } from "@/lib/examples";

export const Route = createFileRoute("/e/$slug")({
  loader: async ({ params }) => {
    const data = await getPublicEvent({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const event = loaderData?.event;
    if (!event) return { meta: [{ title: "Invitation · Xéwlé" }] };
    const title = `${event.names} · ${formatEventDate(event.event_date, { withTime: false })}`;
    const description =
      event.tagline ||
      (event.story ? event.story.slice(0, 150) : event.kind === "soutien" ? "Soutenez cette action : don, matériel ou coup de main." : "Vous êtes invités à célébrer ce jour avec nous.");
    const meta = [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ];
    if (event.cover_image) meta.push({ property: "og:image", content: event.cover_image });
    return { meta };
  },
  component: InvitationPage,
});

function InvitationPage() {
  const { event, confirmedGuests, messages, giftTotal, supporters } = Route.useLoaderData();
  const past = isPastDate(event.event_date);
  const isExample = isExampleSlug(event.slug);
  const isTicketing = event.kind === "billetterie";
  const isSupport = event.kind === "soutien";
  const showGift =
    event.gifts_enabled || (event.fund_enabled !== false && Number(event.fund_goal) > 0);
  const gift = showGift ? (
    <GiftSection event={event} total={giftTotal} supporters={supporters} />
  ) : null;

  useEffect(() => {
    recordVisit({ data: { slug: event.slug, referrer: document.referrer.slice(0, 500) } }).catch(() => {});
  }, [event.slug]);

  return (
    <InvitationLangProvider kind={event.kind}>
      <div className="min-h-screen bg-background" style={themeStyle(event.theme, event.palette)}>
        {isExample ? <ExampleBackLink /> : null}
        <InvitationHero event={event} />
        <EventStory event={event} />
        {isSupport ? (
          <>
            <div id="cadeau" className="scroll-mt-4" />
            {gift}
            <NeedsSection slug={event.slug} needs={event.needs} closed={past} />
          </>
        ) : null}
        <EventProgram items={event.program} />
        <EventGallery images={event.gallery} names={event.names} />
        <EventLocation event={event} />
        <EventSponsors event={event} />
        <EventPracticalInfo event={event} />
        {isTicketing ? (
          <TicketSection event={event} />
        ) : (
          <>
            <div id="reponse" className="scroll-mt-4" />
            <RsvpCard
              slug={event.slug}
              deadline={event.rsvp_deadline}
              eventDate={event.event_date}
              confirmedGuests={confirmedGuests}
            />
            {isSupport ? null : (
              <>
                <div id="cadeau" className="scroll-mt-4" />
                {gift}
              </>
            )}
          </>
        )}
        {past ? <EventThanks /> : null}
        <Guestbook slug={event.slug} messages={messages} />
        {isExample ? <ExampleCta kind={event.kind} /> : <InvitationFooter />}
        <EventActionBar event={event} past={past} example={isExample} />
      </div>
    </InvitationLangProvider>
  );
}