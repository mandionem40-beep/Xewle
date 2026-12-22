import { createFileRoute } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import LandingHero from "@/components/landing/LandingHero";
import EventTypes from "@/components/landing/EventTypes";
import Examples from "@/components/landing/Examples";
import Features from "@/components/landing/Features";
import Steps from "@/components/landing/Steps";
import CtaBand from "@/components/landing/CtaBand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Xewlé — Faire-part & billetterie d'événements" },
      {
        name: "description",
        content:
          "Créez un faire-part élégant ou vendez vos tickets en ligne : un seul lien, RSVP, cadeaux, billets avec QR code et statistiques en temps réel.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <LandingHero />
        <EventTypes />
        <Examples />
        <Features />
        <Steps />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}