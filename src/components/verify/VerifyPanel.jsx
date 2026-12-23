import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useMutation } from "@tanstack/react-query";
import {
  Camera,
  CheckCircle2,
  Clock,
  LoaderCircle as Loader2,
  ScanLine,
  Search,
  XCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { verifyTicket } from "@/lib/server-fns";
import { formatAmount, formatEventDate } from "@/lib/event-utils";

const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
};

const RESULT_STYLES = {
  valide: {
    icon: CheckCircle2,
    label: "VALIDE",
    tone: "border-emerald-500/40 bg-emerald-50 text-emerald-700",
    note: "Ticket marqué comme utilisé.",
  },
  deja_utilise: {
    icon: Clock,
    label: "DÉJÀ UTILISÉ",
    tone: "border-amber-500/40 bg-amber-50 text-amber-700",
    note: "Ce ticket est déjà entré.",
  },
  expire: {
    icon: XCircle,
    label: "EXPIRÉ",
    tone: "border-rose-500/40 bg-rose-50 text-rose-700",
    note: "L'événement est passé : le ticket n'est plus valable.",
  },
  a_payer: {
    icon: Clock,
    label: "NON PAYÉ",
    tone: "border-amber-500/40 bg-amber-50 text-amber-800",
    note: "Paiement non reçu. Faites payer en espèces avant de laisser entrer.",
  },
  annule: {
    icon: XCircle,
    label: "ANNULÉ",
    tone: "border-rose-500/40 bg-rose-50 text-rose-700",
    note: "L'organisateur a annulé ce billet.",
  },
  non_autorise: {
    icon: XCircle,
    label: "NON AUTORISÉ",
    tone: "border-rose-500/40 bg-rose-50 text-rose-700",
    note: "Ce billet appartient à un événement que vous ne contrôlez pas. Demandez à l'organisateur de vous ajouter à son équipe.",
  },
  introuvable: {
    icon: XCircle,
    label: "INTROUVABLE",
    tone: "border-rose-500/40 bg-rose-50 text-rose-700",
    note: "Aucun ticket ne correspond à ce code.",
  },
};

// iPhone et Firefox n'ont pas de lecteur de QR intégré : on charge alors un décodeur, seulement à ce moment-là.
async function createDetector() {
  if ("BarcodeDetector" in window) {
    const formats = await window.BarcodeDetector.getSupportedFormats().catch(() => []);
    if (formats.includes("qr_code")) {
      const native = new window.BarcodeDetector({ formats: ["qr_code"] });
      return async (video) => (await native.detect(video))[0]?.rawValue;
    }
  }
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  return async (video) => {
    if (!video.videoWidth) return undefined;
    const scale = Math.min(1, 640 / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(data, width, height)?.data;
  };
}

export default function VerifyPanel() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  const mutation = useMutation({
    mutationFn: (payload) => verifyTicket({ data: payload }),
    onSuccess: (data) => setResult(data),
    onError: () => setScanError("La vérification n'a pas abouti. Vérifiez votre connexion puis réessayez."),
  });

  const stopScan = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => () => stopScan(), []);

  const check = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return;
    setResult(null);
    setScanError("");
    mutation.mutate({ code: trimmed });
  };

  const startScan = async () => {
    setScanError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("Le scan caméra n'est pas disponible ici. Saisissez le code du billet.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      // La vidéo doit être dans la page avant de recevoir l'image de la caméra.
      flushSync(() => setScanning(true));
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      const detect = await createDetector();

      const loop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const value = await detect(videoRef.current);
          if (value) {
            stopScan();
            setCode(value);
            check(value);
            return;
          }
        } catch {
          // on continue le scan malgré une image illisible
        }
        timerRef.current = setTimeout(loop, 350);
      };

      timerRef.current = setTimeout(loop, 500);
    } catch {
      setScanError("Impossible d'accéder à la caméra. Saisissez le code du billet.");
      stopScan();
    }
  };

  const style = result ? RESULT_STYLES[result.status] ?? RESULT_STYLES.introuvable : null;
  const Icon = style?.icon;

  return (
    <div className="space-y-5">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          check(code);
        }}
        className="space-y-3"
      >
        <Input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="XW-XXXX-XXXX-XXXX"
          className="h-12 border-plum/15 bg-white text-center font-mono text-[13px] uppercase tracking-[0.08em] text-plum placeholder:text-plum/25"
        />
        <div className="grid grid-cols-2 gap-2">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-plum text-[13px] font-medium text-ivory btn-plum disabled:opacity-60"
          >
            {mutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            Vérifier
          </button>
          <button
            type="button"
            onClick={scanning ? stopScan : startScan}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-plum/25 text-[13px] text-plum btn-glass"
          >
            {scanning ? <Camera className="size-4" /> : <ScanLine className="size-4" />}
            {scanning ? "Arrêter" : "Scanner"}
          </button>
        </div>
      </form>

      {scanning ? (
        <div className="overflow-hidden rounded-2xl border border-plum/15 bg-plum-deep">
          <video ref={videoRef} muted playsInline className="h-56 w-full object-cover" />
          <p className="py-2 text-center text-[11px] text-ivory/70">
            Présentez le QR code du billet devant la caméra
          </p>
        </div>
      ) : null}

      {scanError ? (
        <p className="rounded-xl bg-gold/10 px-3 py-2.5 text-[11px] leading-relaxed text-plum/60">
          {scanError}
        </p>
      ) : null}

      {result && style ? (
        <div className={`rounded-3xl border p-5 ${style.tone}`}>
          <div className="flex items-center gap-3">
            <Icon className="size-7 shrink-0" />
            <div>
              <p className="font-display text-xl tracking-[0.06em]">{style.label}</p>
              <p className="text-[11px] opacity-80">{style.note}</p>
            </div>
          </div>

          {result.ticket ? (
            <div className="mt-4 space-y-1.5 rounded-2xl bg-white/70 p-4 text-[12px] text-plum">
              <p className="font-display text-base">{result.ticket.first_name} {result.ticket.last_name}</p>
              <p className="text-plum/60">{result.ticket.type_name}</p>
              <p className="font-mono text-[11px] text-plum/50">{result.ticket.code}</p>
              {result.ticket.used_at ? (
                <p className="text-[11px] text-plum/50">
                  Entré le {formatDateTime(result.ticket.used_at)}
                </p>
              ) : null}
            </div>
          ) : null}

          {result.status === "a_payer" ? (
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate({ code: result.ticket.code, paid: true })}
              className="btn-plum mt-4 h-12 w-full rounded-full text-[14px] font-medium text-ivory disabled:opacity-60"
            >
              {formatAmount(result.ticket.price)} reçus en espèces, laisser entrer
            </button>
          ) : null}

          {result.event ? (
            <p className="mt-3 text-[11px] text-plum/60">
              {result.event.names} · {formatEventDate(result.event.event_date)}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}