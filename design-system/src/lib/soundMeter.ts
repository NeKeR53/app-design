/*
 * Le son en cours, hors de React (D-858). L'app pousse les niveaux 10 fois par seconde ; l'onde se redessine seule dans
 * le DOM et la durée ne redessine que son texte, une fois par seconde. Rien d'autre ne se rend.
 */
import { useCallback, useSyncExternalStore } from "react";

/** Ce que le son vaut à l'instant. */
export interface SoundMeterReading {
  /** Niveaux de 0 à 1, le plus récent à la fin. 64 suffisent. */
  levels: readonly number[];
  /** Durée écoulée, en millisecondes. */
  elapsedMs: number;
  /** Plus aucun son : l'onde est plate. */
  isMuted?: boolean;
}

/** Un son en cours. Garder le même objet pendant tout l'enregistrement. */
export interface SoundMeter {
  /** Appelle `listener` à chaque nouveau niveau, 10 fois par seconde au plus. Rend l'arrêt. */
  subscribe: (listener: () => void) => () => void;
  read: () => SoundMeterReading;
}

/** « 12:23 », puis « 1:02:23 » au-delà d'une heure. */
export function clockText(ms: number): string {
  const all = Math.max(0, Math.floor(ms / 1000));
  const two = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(all / 3600);
  const rest = `${two(Math.floor(all / 60) % 60)}:${two(all % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

/** Durée écoulée, à la seconde : un rendu par seconde, dans le seul composant abonné. */
export function useMeterClock(meter: SoundMeter): string {
  const subscribe = useCallback((listener: () => void) => meter.subscribe(listener), [meter]);
  const read = useCallback(() => clockText(meter.read().elapsedMs), [meter]);
  return useSyncExternalStore(subscribe, read, read);
}
