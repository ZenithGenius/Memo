import { useEffect, useState } from "react";

const DURATION_MS = 600;

const prefersReducedMotion = () => "matchMedia" in window && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Valeur d'un indicateur qui monte jusqu'à sa cible ; immédiate si le système demande moins d'animations. */
export function AnimatedNumber({ value, format = (n) => n.toLocaleString("fr-FR") }: { value: number; format?: (n: number) => string }) {
  const [reduced] = useState(prefersReducedMotion);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / DURATION_MS);
      setShown(Math.round(value * (1 - (1 - k) ** 3)));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); };
  }, [value, reduced]);

  return <span aria-label={format(value)}><span aria-hidden>{format(reduced ? value : shown)}</span></span>;
}
