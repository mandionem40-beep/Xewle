import { useEffect, useRef } from "react";

// Rangée qui défile sans fin. On peut la faire glisser du doigt : elle repart toute seule ensuite.
export default function Marquee({ items, renderItem, itemClassName = "", speed = 34, reverse = false, label }) {
  const track = useRef(null);
  // Une rangée courte est recopiée une fois de plus, sinon un grand écran en verrait le bout.
  const copies = items.length < 6 ? 3 : 2;

  useEffect(() => {
    const node = track.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let frame = 0;
    let last = 0;
    let position = 0;
    let resumeAt = 0;
    let held = false;
    // Largeur d'une copie de la liste : au-delà, on revient au même endroit sans que cela se voie.
    const loop = () => node.children[items.length].offsetLeft - node.children[0].offsetLeft;

    const step = (now) => {
      const elapsed = Math.min(now - last, 60);
      last = now;
      const width = loop();
      if (held || now < resumeAt) {
        position = node.scrollLeft;
      } else {
        position += ((reverse ? -speed : speed) * elapsed) / 1000;
      }
      if (position >= width) position -= width;
      else if (position <= 0) position += width;
      if (Math.abs(node.scrollLeft - position) >= 0.5) node.scrollLeft = position;
      frame = requestAnimationFrame(step);
    };

    const pause = () => {
      resumeAt = performance.now() + 2200;
    };
    const hold = (event) => {
      if (event.type === "focusin" && !event.target.matches(":focus-visible")) return;
      held = true;
    };
    const release = () => {
      held = false;
      pause();
    };
    const enter = (event) => event.pointerType === "mouse" && hold(event);
    const leave = (event) => event.pointerType === "mouse" && release();

    const listeners = [
      ["touchstart", hold],
      ["touchend", release],
      ["touchcancel", release],
      ["wheel", pause],
      ["focusin", hold],
      ["focusout", release],
      ["pointerenter", enter],
      ["pointerleave", leave],
    ];
    listeners.forEach(([name, listener]) => node.addEventListener(name, listener, { passive: true }));

    // Hors de l'écran, rien ne tourne : la batterie est épargnée.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      listeners.forEach(([name, listener]) => node.removeEventListener(name, listener));
    };
  }, [items.length, reverse, speed]);

  return (
    <div className="marquee">
      <ul ref={track} aria-label={label} className="marquee-track">
        {Array.from({ length: copies }, () => items).flat().map((item, index) => {
          const copy = index >= items.length;
          return (
            <li key={index} aria-hidden={copy || undefined} className={`shrink-0 ${itemClassName}`}>
              {renderItem(item, copy)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
