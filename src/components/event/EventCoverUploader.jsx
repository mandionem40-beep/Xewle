import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle as Loader2 } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/upload";
import { Image } from "@/components/ui/image";

export default function EventCoverUploader({ value, onChange }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch {
      toast.error("La photo n'a pas pu être envoyée. Vérifiez votre connexion puis réessayez.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="relative h-44 overflow-hidden rounded-2xl border border-dashed border-plum/25 bg-ivory/40">
      {value ? (
        <>
          <Image
            src={value}
            alt="Photo de couverture"
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-plum/90 px-3 py-1.5 text-[11px] text-ivory backdrop-blur transition hover:bg-plum"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
            Changer
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex h-full w-full flex-col items-center justify-center gap-2 text-[12px] text-plum/50 transition hover:bg-ivory/70 hover:text-plum"
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          Ajouter une photo de couverture
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
    </div>
  );
}