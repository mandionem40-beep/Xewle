import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { useInvitation } from "@/components/event/InvitationLangProvider";
import { sizedPhoto } from "@/lib/photo";

// Rythme de la mosaïque : grande, deux verticales, large… puis on recommence.
const SHAPES = ["col-span-2 aspect-[4/3]", "aspect-[3/4]", "aspect-[3/4]", "col-span-2 aspect-[16/9]", "aspect-square", "aspect-square"];
const shapeOf = (index, total) => {
  const shape = SHAPES[index % SHAPES.length];
  // Une dernière photo seule sur sa ligne prend toute la largeur.
  const alone = index === total - 1 && [1, 4].includes(index % SHAPES.length);
  return alone ? "col-span-2 aspect-[16/9]" : shape;
};

const ARROW =
  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-plum-deep/70 text-ivory backdrop-blur";

export default function EventGallery({ images, names }) {
  const { t } = useInvitation();
  const [active, setActive] = useState(null);
  const touch = useRef(0);
  const total = images?.length ?? 0;
  const open = active !== null;
  const move = (step) => setActive((index) => (index === null ? null : (index + step + total) % total));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!total) return null;

  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="eyebrow text-gold">{t("gallery.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-plum sm:text-4xl">{t("gallery.title")}</h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2 sm:mt-10 sm:gap-3">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`${t("gallery.photo")} ${index + 1}`}
              className={`reveal group relative overflow-hidden rounded-3xl bg-plum/10 ${shapeOf(index, total)}`}
            >
              <Image
                src={sizedPhoto(image, 720)}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15" />
            </button>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={(next) => (next ? null : setActive(null))}>
        <DialogContent className="max-w-3xl border-none bg-plum-deep/95 p-2 text-ivory">
          <DialogTitle className="sr-only">{t("gallery.photo")}</DialogTitle>
          {open ? (
            <div
              className="relative"
              onTouchStart={(event) => (touch.current = event.touches[0].clientX)}
              onTouchEnd={(event) => {
                const distance = event.changedTouches[0].clientX - touch.current;
                if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1);
              }}
            >
              <Image
                key={active}
                src={sizedPhoto(images[active], 1400)}
                alt={`${names}, photo ${active + 1}`}
                className="h-[72svh] w-full rounded-xl object-contain"
              />
              {total > 1 ? (
                <>
                  <button type="button" onClick={() => move(-1)} aria-label="Photo précédente" className={`${ARROW} left-2`}>
                    <ChevronLeft className="size-5" />
                  </button>
                  <button type="button" onClick={() => move(1)} aria-label="Photo suivante" className={`${ARROW} right-2`}>
                    <ChevronRight className="size-5" />
                  </button>
                </>
              ) : null}
              <p className="py-2 text-center text-[12px] text-ivory/75">
                {active + 1} / {total}
              </p>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
