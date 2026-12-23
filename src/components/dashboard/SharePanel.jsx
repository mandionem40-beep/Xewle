import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Share2 } from "lucide-react";
import EventQr from "@/components/dashboard/EventQr";
import { copyText } from "@/lib/clipboard";

export default function SharePanel({ event }) {
  const { slug, kind } = event;
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(`${window.location.origin}/e/${slug}`), [slug]);

  const copy = async () => {
    if (!(await copyText(url, "Lien copié"))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const message =
    kind === "billetterie"
      ? `Billets en vente ! Réservez votre place : ${url}`
      : kind === "soutien"
        ? `Nous avons besoin de votre soutien. Un don, du matériel ou un coup de main, tout est ici : ${url}`
        : `Vous êtes invités ! Voici notre faire-part : ${url}`;

  return (
    <div className="rounded-3xl border border-gold/40 bg-white p-5">
      <div className="flex items-center gap-2">
        <Share2 className="size-4 text-gold" />
        <p className="text-[11px] uppercase tracking-[0.2em] text-plum/45">Votre lien à partager</p>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center rounded-xl border border-plum/10 bg-ivory/50 px-3 py-2.5">
          <span className="truncate text-[12px] text-plum/70">{url || "Chargement…"}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-plum/15 px-4 text-[12px] text-plum btn-glass"
        >
          {copied ? <Check className="mr-1.5 size-3.5 text-green-600" /> : <Copy className="mr-1.5 size-3.5" />}
          {copied ? "Copié" : "Copier"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-plum px-4 text-[12px] font-medium text-ivory btn-plum"
        >
          <MessageCircle className="mr-1.5 size-3.5" />
          WhatsApp
        </a>
        <a
          href={`/e/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border border-plum/15 px-3 text-plum btn-glass"
          title="Ouvrir la page"
        >
          <ExternalLink className="size-3.5" />
        </a>
      </div>

      <p className="mt-3 text-[11px] text-plum/40">
        Publiez ce lien sur vos statuts ou dans vos groupes WhatsApp : vos invités n'ont pas besoin
        de créer un compte.
      </p>

      <EventQr url={url} event={event} />
    </div>
  );
}