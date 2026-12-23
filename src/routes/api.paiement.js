import { createFileRoute } from "@tanstack/react-router";
import { closeCheckout, refreshCheckout } from "@/lib/checkout.server";
import { gatewayFor, readPaytechNotice } from "@/lib/gateway.server";

// Notification de l'agrégateur. Elle ne vaut jamais preuve à elle seule : PayDunya est réinterrogé,
// et la signature de PayTech est recalculée avec notre clé.
async function readNotice(request) {
  if (request.headers.get("content-type")?.includes("json")) return request.json();
  return Object.fromEntries(new URLSearchParams(await request.text()));
}

async function receive({ request, context }) {
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[a-f0-9]{32}$/.test(id)) return new Response("Introuvable", { status: 404 });
  const b = context.getDb().asServiceRole;
  const checkout = await b.entities.Checkout.get(id).catch(() => null);
  if (!checkout) return new Response("Introuvable", { status: 404 });
  if (checkout.provider === "paytech") {
    const [gateway, notice] = await Promise.all([gatewayFor(b, "paytech"), readNotice(request).catch(() => ({}))]);
    if (gateway) await closeCheckout(b, checkout, readPaytechNotice(gateway, checkout, notice));
  } else {
    await refreshCheckout(b, checkout);
  }
  return new Response("OK");
}

export const Route = createFileRoute("/api/paiement")({ server: { handlers: { POST: receive } } });
