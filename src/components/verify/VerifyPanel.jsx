import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useMutation } from "@tanstack/react-query";
import { Check, LoaderCircle, ScanLine, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SCAN_RESULTS } from "@/lib/scan-results";

const formatTime = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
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

// Réponse plein écran, lisible à bout de bras : vert, on laisse passer ; rouge, on refuse.
function Verdict({ result, onNext }) {
  const { label, note } = SCAN_RESULTS[result.status] ?? SCAN_RESULTS.introuvable;
  const accepted = result.status === "valide";
  const Icon = accepted ? Check : X;
  const { ticket } = result;

  return (
    <div
      role="alertdialog"
      aria-label={accepted ? "Billet valide" : "Billet refusé"}
      className={`fixed inset-0 z-[80] !mt-0 flex flex-col items-center justify-between overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10 text-center text-white ${
        accepted ? "bg-emerald-700" : "bg-rose-700"
      }`}
    >
      <div className="my-auto w-full max-w-md py-6">
        <span className="mx-auto grid size-28 place-items-center rounded-full bg-white/20">
          <Icon className="size-16" strokeWidth={3} />
        </span>
        <p className="mt-6 text-4xl font-semibold">{accepted ? "Laissez passer" : "Ne laissez pas passer"}</p>
        <p className="mt-2 text-xl font-medium">{label}</p>
        {ticket ? (
          <div className="mt-6 rounded-2xl bg-white/15 px-5 py-4">
            <p className="break-words text-2xl font-semibold">
              {ticket.first_name} {ticket.last_name}
            </p>
            <p className="mt-1 text-lg">{ticket.type_name}</p>
          </div>
        ) : null}
        <p className="mt-5 text-[16px] leading-relaxed">
          {result.status === "deja_utilise" && ticket?.used_at
            ? `Ce billet est déjà entré à ${formatTime(ticket.used_at)}${result.entered_by ? `, contrôlé par ${result.entered_by}` : ""}.`
            : note}
        </p>
      </div>
      <button
        type="button"
        autoFocus
        onClick={onNext}
        className={`h-16 w-full max-w-md shrink-0 rounded-full bg-white text-xl font-semibold ${
          accepted ? "text-emerald-800" : "text-rose-800"
        }`}
      >
        Personne suivante
      </button>
    </div>
  );
}

export default function VerifyPanel({ verify }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [problem, setProblem] = useState("");
  const video = useRef(null);
  const camera = useRef(null);
  const timer = useRef(null);
  const busy = useRef(false);
  const last = useRef({ value: "", until: 0 });

  const mutation = useMutation({
    mutationFn: verify,
    onSuccess: (data) => {
      setResult(data);
      navigator.vibrate?.(data.status === "valide" ? 120 : [200, 100, 200]);
    },
    onError: (issue) => {
      busy.current = false;
      setProblem(
        /lien/.test(issue?.message) ? issue.message : "Pas de réponse. Vérifiez votre connexion, puis scannez à nouveau.",
      );
    },
  });

  const stop = () => {
    clearTimeout(timer.current);
    camera.current?.lock?.release?.().catch(() => {});
    camera.current?.stream.getTracks().forEach((track) => track.stop());
    camera.current = null;
    setScanning(false);
  };
  useEffect(() => stop, []);

  const check = (value) => {
    const text = String(value || "").trim();
    if (text.length < 3 || busy.current) return;
    busy.current = true;
    last.current = { value: text, until: Infinity };
    setProblem("");
    mutation.mutate(text);
  };

  const next = () => {
    // Le même billet est souvent encore devant la caméra : on l'ignore quelques secondes.
    last.current.until = Date.now() + 4000;
    busy.current = false;
    setResult(null);
    setCode("");
  };

  const start = async () => {
    setProblem("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setProblem("La caméra n'est pas disponible ici. Saisissez le code du billet.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      camera.current = { stream };
      // La vidéo doit être dans la page avant de recevoir l'image de la caméra.
      flushSync(() => setScanning(true));
      video.current.srcObject = stream;
      await video.current.play();
      // L'écran reste allumé pendant le contrôle, quand le téléphone le permet.
      camera.current.lock = await navigator.wakeLock?.request("screen").catch(() => null);
      const detect = await createDetector();
      const loop = async () => {
        if (!camera.current || !video.current) return;
        if (!busy.current) {
          const value = await detect(video.current).catch(() => undefined);
          const repeated = value === last.current.value && Date.now() < last.current.until;
          if (value && !repeated) check(value);
        }
        timer.current = setTimeout(loop, 250);
      };
      loop();
    } catch {
      stop();
      setProblem("La caméra est bloquée. Autorisez-la dans votre navigateur, ou saisissez le code du billet.");
    }
  };

  return (
    <div className="space-y-4">
      {scanning ? (
        <div className="overflow-hidden rounded-3xl border border-plum/15 bg-plum-deep">
          <div className="relative">
            <video ref={video} muted playsInline className="aspect-square w-full object-cover" />
            <span className="pointer-events-none absolute inset-[16%] rounded-3xl border-4 border-gold" />
            {mutation.isPending ? (
              <span className="absolute inset-0 grid place-items-center bg-plum-deep/60">
                <LoaderCircle className="size-12 animate-spin text-ivory" />
              </span>
            ) : null}
          </div>
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <p className="text-[14px] text-ivory">Placez le QR code dans le cadre</p>
            <button type="button" onClick={stop} className="h-11 rounded-full border border-ivory/30 px-5 text-[13px] text-ivory">
              Arrêter
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          className="btn-plum flex h-20 w-full items-center justify-center gap-3 rounded-3xl bg-plum text-xl font-medium text-ivory"
        >
          <ScanLine className="size-7" /> Scanner un billet
        </button>
      )}

      {problem ? (
        <p role="alert" className="rounded-2xl bg-gold/20 px-4 py-3 text-[14px] leading-relaxed text-plum">
          {problem}
        </p>
      ) : null}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          last.current.until = 0;
          check(code);
        }}
        className="surface-card rounded-3xl p-4"
      >
        <label htmlFor="ticket-code" className="text-[13px] text-plum/70">
          QR code illisible ? Tapez le code du billet
        </label>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <Input
            id="ticket-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="XW-XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            className="h-12 border-plum/15 bg-white font-mono text-[14px] uppercase text-plum placeholder:text-plum/30"
          />
          <button
            type="submit"
            disabled={mutation.isPending}
            aria-label="Vérifier ce code"
            className="btn-plum grid size-12 place-items-center rounded-full bg-plum text-ivory disabled:opacity-60"
          >
            {mutation.isPending ? <LoaderCircle className="size-5 animate-spin" /> : <Search className="size-5" />}
          </button>
        </div>
      </form>

      {result ? <Verdict result={result} onNext={next} /> : null}
    </div>
  );
}
