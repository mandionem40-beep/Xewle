import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import Logo from "@/components/brand/Logo";
import VerifyPanel from "@/components/verify/VerifyPanel";
import { formatEventDate } from "@/lib/event-utils";
import { getGate, scanAtGate } from "@/lib/gate-fns";

export const Route = createFileRoute("/entree/$token")({
  loader: ({ params }) => getGate({ data: { token: params.token } }),
  head: () => ({
    meta: [
      { title: "Contrôle à l'entrée · Xéwlé" },
      { name: "robots", content: "noindex" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: GatePage,
});

function GatePage() {
  const gate = Route.useLoaderData();
  const { token } = Route.useParams();
  const [seen, setSeen] = useState({ accepted: new Set(), refused: new Set() });

  if (!gate) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-center">
        <div>
          <Logo title="" className="mx-auto size-16" />
          <h1 className="mt-5 font-display text-2xl text-plum">Ce lien n'est plus actif</h1>
          <p className="mt-2 text-[14px] text-plum/70">Demandez un nouveau lien à l'organisateur.</p>
        </div>
      </main>
    );
  }

  const count = ({ status, ticket }, code) =>
    setSeen((current) => {
      const name = status === "valide" ? "accepted" : "refused";
      return { ...current, [name]: new Set(current[name]).add(ticket?.code || code.toUpperCase()) };
    });

  const verify = async (code) => {
    const result = await scanAtGate({ data: { token, code } });
    count(result, code);
    return result;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="plum-gradient grain text-ivory">
        <div className="mx-auto flex max-w-md items-center gap-3 px-5 py-4">
          <Logo title="" className="size-11 shrink-0" />
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl">{gate.event.names}</h1>
            <p className="truncate text-[12px] text-ivory/75">{formatEventDate(gate.event.event_date)}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-5 py-6">
        <p className="text-[15px] text-plum">
          Bonjour <span className="font-medium">{gate.name}</span>. Vert : la personne entre. Rouge : elle n'entre pas.
        </p>
        {gate.ended ? (
          <p className="rounded-2xl bg-gold/20 px-4 py-3 text-[14px] text-plum">Cet événement est terminé.</p>
        ) : (
          <VerifyPanel verify={verify} />
        )}
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-3xl bg-emerald-50 p-4 text-emerald-800">
            <p className="font-display text-3xl">{gate.accepted + seen.accepted.size}</p>
            <p className="mt-1 text-[13px]">Entrés</p>
          </div>
          <div className="rounded-3xl bg-rose-50 p-4 text-rose-800">
            <p className="font-display text-3xl">{gate.refused + seen.refused.size}</p>
            <p className="mt-1 text-[13px]">Refusés</p>
          </div>
        </div>
      </main>
    </div>
  );
}
