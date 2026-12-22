import { useEffect, useRef, useState } from "react";

const plain = (value) => new Intl.NumberFormat("fr-FR").format(value);

// Le chiffre monte jusqu'à sa valeur, puis glisse de l'ancienne à la nouvelle quand les données changent.
export default function CountUp({ value, format = plain, duration = 900 }) {
  const target = Number(value) || 0;
  const [shown, setShown] = useState(target);
  const from = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || from.current === target) {
      setShown(target);
      return undefined;
    }
    const origin = from.current;
    const start = performance.now();
    let frame;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 4;
      const current = Math.round(origin + (target - origin) * eased);
      from.current = current;
      setShown(current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return (
    <span className="tabular-nums">
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(target)}</span>
    </span>
  );
}
