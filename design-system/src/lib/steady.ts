/*
 * Valeurs affichées avec retenue (D-741, D-742) : une ligne qui change au plus toutes les 600 ms, une étape finie qui
 * se montre avant que la suivante monte. Les minuteries vivent dans un effet : rien n'est lu ni écrit pendant le rendu.
 */
import { useEffect, useRef, useState } from "react";

/** La dernière valeur donnée, changée au plus une fois par `interval` : des valeurs brèves ne font pas clignoter. */
export function useSteady<T extends string | number | undefined>(value: T, interval: number): T {
  const [shown, setShown] = useState(value);
  const changedAt = useRef(0);
  useEffect(() => {
    if (shown === value) return undefined;
    const wait = Math.max(0, changedAt.current + interval - performance.now());
    const timer = setTimeout(() => {
      changedAt.current = performance.now();
      setShown(value);
    }, wait);
    return () => clearTimeout(timer);
  }, [value, shown, interval]);
  return shown;
}

/** Rang affiché : il attend `delay(de, vers)` avant de suivre le vrai rang. */
export function useHeldStep(value: number, delay: (from: number, to: number) => number): number {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (shown === value) return undefined;
    const timer = setTimeout(() => setShown(value), delay(shown, value));
    return () => clearTimeout(timer);
  }, [value, shown, delay]);
  return shown;
}

/** Secondes entières écoulées depuis `start` ; sans départ, rien ne tourne. */
export function useElapsed(start: number | Date | undefined): number {
  const from = start === undefined ? undefined : typeof start === "number" ? start : start.getTime();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (from === undefined) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [from]);
  return from === undefined ? 0 : Math.max(0, Math.floor((now - from) / 1000));
}
