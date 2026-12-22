import { useState } from "react";

const FALLBACK = "/icons/mark.svg";

// Image avec repli : une photo cassée laisse place à l'emblème Xewlé.
export function Image({ src, className, onError, ...props }) {
  const [broken, setBroken] = useState(null);
  const failed = !src || broken === src;
  return (
    <img
      {...props}
      src={failed ? FALLBACK : src}
      className={failed ? `${className ?? ""} !object-contain p-6 opacity-40` : className}
      onError={(event) => {
        if (failed) return;
        setBroken(src);
        onError?.(event);
      }}
    />
  );
}
