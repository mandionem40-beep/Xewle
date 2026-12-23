import { useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Download, FileText, LoaderCircle as Loader2, QrCode } from "lucide-react";
import { downloadQr } from "@/lib/qr";

export default function TicketDownload({ targetRef, code }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const capture = async () => {
    const node = targetRef.current;
    if (!node) throw new Error("Ticket indisponible");
    return html2canvas(node, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      imageTimeout: 8000,
    });
  };

  const downloadPng = async () => {
    setBusy("png");
    setError("");
    try {
      const canvas = await capture();
      const link = document.createElement("a");
      link.download = `billet-${code}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (issue) {
      setError("Le téléchargement a échoué. Réessayez dans un instant.");
    } finally {
      setBusy("");
    }
  };

  const downloadPdf = async () => {
    setBusy("pdf");
    setError("");
    try {
      const canvas = await capture();
      const width = canvas.width / 2;
      const height = canvas.height / 2;
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: [width, height] });
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, width, height);
      pdf.save(`billet-${code}.pdf`);
    } catch (issue) {
      setError("Le téléchargement a échoué. Réessayez dans un instant.");
    } finally {
      setBusy("");
    }
  };

  const downloadCode = async () => {
    setBusy("qr");
    setError("");
    try {
      await downloadQr(code, `billet-${code}`);
    } catch {
      setError("Le téléchargement a échoué. Réessayez dans un instant.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-center text-[12px] text-plum/65">Téléchargez votre billet pour l'avoir même sans connexion.</p>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={downloadPng}
          disabled={Boolean(busy)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-plum px-2 text-[13px] font-medium text-ivory btn-plum disabled:opacity-60"
        >
          {busy === "png" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Image
        </button>
        <button
          type="button"
          onClick={downloadPdf}
          disabled={Boolean(busy)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-plum/25 px-2 text-[13px] text-plum btn-glass disabled:opacity-60"
        >
          {busy === "pdf" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <FileText className="size-4" />
          )}
          PDF
        </button>
        <button
          type="button"
          onClick={downloadCode}
          disabled={Boolean(busy)}
          className="btn-glass inline-flex h-11 items-center justify-center gap-2 rounded-full border border-plum/25 px-2 text-[13px] text-plum disabled:opacity-60"
        >
          {busy === "qr" ? <Loader2 className="size-4 animate-spin" /> : <QrCode className="size-4" />}
          QR code
        </button>
      </div>
      {error ? <p className="text-center text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}