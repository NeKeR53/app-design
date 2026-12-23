/**
 * Horloge partagée (D-784) : une seule minuterie d'une seconde pour toutes les durées affichées. Elle s'arrête avec le
 * dernier abonné. Seul le composant abonné se redessine : à mettre au plus près du texte.
 */
import { useSyncExternalStore } from "react";

const subscribers = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let now = 0;

/** Lecture stable entre deux secondes : React relit la valeur plusieurs fois par rendu. */
function read() {
  const current = Date.now();
  if (Math.abs(current - now) >= 1000) now = current;
  return now;
}

function subscribe(notify: () => void) {
  subscribers.add(notify);
  timer ??= setInterval(() => {
    now = Date.now();
    for (const each of subscribers) each();
  }, 1000);
  return () => {
    subscribers.delete(notify);
    if (subscribers.size) return;
    clearInterval(timer);
    timer = undefined;
  };
}

const midnight = () => new Date(read()).setHours(0, 0, 0, 0);

/** L'instant présent, en ms, à la seconde. */
export const useSecond = () => useSyncExternalStore(subscribe, read, read);

const minute = () => Math.floor(read() / 60_000) * 60_000;

/** L'instant présent, à la minute : redessine une fois par minute. */
export const useMinute = () => useSyncExternalStore(subscribe, minute, minute);

/** Le début du jour, en ms : redessine seulement à minuit. */
export const useToday = () => useSyncExternalStore(subscribe, midnight, midnight);
