import { useState } from "react";
import { Download, LoaderCircle, Printer } from "lucide-react";
import { toast } from "sonner";
import { downloadPoster, downloadQr, qrImage } from "@/lib/qr";
import { formatEventDate } from "@/lib/event-utils";

const INVITES = {
  billetterie: "Scannez pour prendre votre billet",
  soutien: "Scannez pour nous soutenir",
};

export default function EventQr({ url, event }) {
  const [busy, setBusy] = useState("");

  const run = async (name, action) => {
    setBusy(name);
    try {
      await action();
    } catch {
      toast.error("Le téléchargement a échoué. Réessayez.");
    } finally {
      setBusy("");
    }
  };

  const poster = () =>
    downloadPoster({
      url,
      name: event.names || event.title,
      date: formatEventDate(event.event_date),
      place: event.venue_name,
      invite: INVITES[event.kind] ?? "Scannez pour ouvrir l'invitation",
    });

  return (
    <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl bg-ivory/60 p-4 sm:flex-row">
      <div className="size-36 shrink-0 overflow-hidden rounded-xl border border-plum/10 bg-white">
        {url ? <img src={qrImage(url)} alt="QR code de votre page" className="size-full" /> : null}
      </div>
      <div className="w-full min-w-0 text-center sm:text-left">
        <p className="font-display text-lg text-plum">QR code de votre page</p>
        <p className="mt-1 text-[12px] leading-relaxed text-plum/65">
          À imprimer sur vos cartes et affiches, ou à envoyer. Un scan ouvre votre page.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!url || Boolean(busy)}
            onClick={() => run("qr", () => downloadQr(url, event.names || event.title))}
            className="btn-plum inline-flex h-11 items-center justify-center gap-2 rounded-full bg-plum text-[13px] font-medium text-ivory disabled:opacity-60"
          >
            {busy === "qr" ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
            QR code
          </button>
          <button
            type="button"
            disabled={!url || Boolean(busy)}
            onClick={() => run("poster", poster)}
            className="btn-glass inline-flex h-11 items-center justify-center gap-2 rounded-full border border-plum/15 text-[13px] text-plum disabled:opacity-60"
          >
            {busy === "poster" ? <LoaderCircle className="size-4 animate-spin" /> : <Printer className="size-4" />}
            Affiche
          </button>
        </div>
      </div>
    </div>
  );
}
