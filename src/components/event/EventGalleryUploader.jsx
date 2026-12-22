import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle as Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/upload";
import { Image } from "@/components/ui/image";

export default function EventGalleryUploader({ images, onChange }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    try {
      const room = Math.max(0, 12 - images.length);
      const sent = await Promise.allSettled(files.slice(0, room).map(uploadImage));
      const uploaded = sent.filter((item) => item.status === "fulfilled").map((item) => item.value);
      if (uploaded.length) onChange([...images, ...uploaded]);
      if (uploaded.length < sent.length) throw new Error("Envoi incomplet");
    } catch {
      toast.error("Certaines photos n'ont pas été envoyées. Vérifiez votre connexion puis réessayez.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {images.map((image) => (
          <div key={image} className="group relative aspect-square overflow-hidden rounded-xl">
            <Image src={image} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(images.filter((item) => item !== image))}
              aria-label="Retirer la photo"
              className="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-plum-deep/80 text-ivory transition hover:bg-plum"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy || images.length >= 12}
          aria-label="Ajouter des photos"
          className="grid aspect-square place-items-center rounded-xl border border-dashed border-plum/25 text-plum/40 transition hover:border-plum/50 hover:text-plum"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />
      <p className="mt-2 text-[11px] text-plum/40">Jusqu'à 12 photos.</p>
    </div>
  );
}