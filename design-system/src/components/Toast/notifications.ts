/**
 * File de notifications de Socle (Toast.spec.md, NotificationCenter.spec.md).
 * Une seule file par app, créée par `createNotifications()` et passée à `SocleProvider`.
 * Elle alimente les toasts (moteur React Aria, D-150) et le centre de notifications (D-156).
 * Elle s'utilise aussi hors de React : `notifications.notify({...})`.
 */
import type { ReactNode } from "react";
import { ToastTimers } from "./timers";

export type NotificationTone = "success" | "info" | "warning" | "danger";

export interface NotificationAction {
  /** Libellé court : « Annuler », « Réessayer ». */
  label: string;
  onAction: () => void;
}

export interface NotifyOptions {
  title: string;
  /** Texte sous le titre ; les retours à la ligne sont conservés. */
  description?: string;
  /** Ton (D-152). Défaut : `info`. */
  tone?: NotificationTone;
  /** Action unique du toast ; la choisir ferme le toast (D-155). La ligne du centre la garde (D-822). */
  action?: NotificationAction;
  /** Seconde action, montrée dans le centre seulement : le toast n'en porte qu'une (D-155, D-822). */
  secondaryAction?: NotificationAction;
  /**
   * Durée en ms, 5 000 au minimum ; `null` : jusqu'à fermeture, pour ce qui attend une réponse. Défaut : 5 000, 8 000 avec
   * une action ou pour `warning`, 12 000 pour `danger` (D-820).
   */
  duration?: number | null;
  /** Carré de qui parle (`Sidebar.Mark`), à la place de l'icône du ton : un agent qui attend une réponse (D-820). */
  mark?: ReactNode;
  /**
   * Même clé, même ton et même texte : la notification remplace la précédente. Sans clé, seules une alerte et une erreur
   * identiques, sans action, se regroupent ; elles comptent leurs fois (D-821).
   */
  dedupeKey?: string;
  /** `false` : ligne du centre seule, sans toast (D-156). */
  toast?: boolean;
  /** `false` : toast seul, hors du centre (D-156). */
  history?: boolean;
  /** Origine, affichée dans le centre. */
  source?: string;
  /** Ouvre l'élément lié depuis le centre (D-156). */
  onOpen?: () => void;
}

/** Une ligne du centre de notifications. */
export interface NotificationRecord {
  id: string;
  title: string;
  description?: string;
  tone: NotificationTone;
  source?: string;
  /** Date de la notification, en ms depuis l'époque Unix. */
  at: number;
  read: boolean;
  onOpen?: () => void;
  /** Actions encore à faire (D-822). Des fonctions : elles ne se persistent pas. */
  action?: NotificationAction;
  secondaryAction?: NotificationAction;
  mark?: ReactNode;
  dedupeKey?: string;
  /** Nombre de fois, à partir de 2, pour une alerte ou une erreur répétée (D-821). */
  count?: number;
}

/** Contenu d'un toast dans la file React Aria. */
export interface ToastContent {
  id: string;
  title: string;
  description?: string;
  tone: NotificationTone;
  action?: NotificationAction;
  mark?: ReactNode;
}

export interface NotificationsOptions {
  /** Notifications restaurées au démarrage (D-158). */
  initial?: NotificationRecord[];
  /** Appelé à chaque changement de la liste du centre, pour la persister (D-158). */
  onChange?: (items: NotificationRecord[]) => void;
}

export interface Notifications {
  /** Montre un toast et ajoute une ligne au centre ; renvoie l'identifiant. */
  notify(options: NotifyOptions): string;
  /** Ferme le toast, s'il est affiché. La ligne du centre reste. */
  dismiss(id: string): void;
  /** Retire une ligne du centre. */
  remove(id: string): void;
  /** Vide le centre. */
  clear(): void;
  /** Marque ces lignes comme lues et ferme leur toast : l'utilisateur les a lues ailleurs dans l'app (D-875). */
  markRead(...ids: string[]): void;
  /** Marque toutes les lignes comme lues. */
  markAllRead(): void;
  /** Lignes du centre, la plus récente en premier. */
  getItems(): NotificationRecord[];
  /**
   * L'app compte elle-même ce qui attend, et le montre aussi ailleurs (l'icône du système) : la cloche porte ce nombre au
   * lieu des non-lues. `null` : la cloche compte ses lignes (D-877).
   */
  setWaiting(count: number | null): void;
  /** Le nombre donné par `setWaiting`. */
  getWaiting(): number | null;
  /** Suit les changements du centre ; renvoie la fonction de désabonnement. */
  subscribe(listener: () => void): () => void;
  /** Exécute une action d'une ligne du centre, ferme son toast et retire l'action : elle ne se fait qu'une fois (D-822). */
  runAction(id: string, which?: "action" | "secondaryAction"): void;
  /** @internal File React Aria des toasts, et leur temps. */
  readonly toastQueue: ToastTimers<ToastContent>;
}

/** Toasts visibles en même temps (D-154). */
export const MAX_VISIBLE_TOASTS = 3;
/** Lignes gardées dans le centre (D-158). */
export const MAX_HISTORY = 100;
/** Durée minimale d'un toast (D-153). */
export const MIN_DURATION = 5_000;
/** Durée avec une action, ou pour une alerte (D-153, D-820). */
export const LONG_DURATION = 8_000;
/** Durée d'une erreur (D-820). */
export const DANGER_DURATION = 12_000;

/** Durée d'un toast selon D-820 ; `null` : jusqu'à fermeture. */
export function toastDuration(tone: NotificationTone, hasAction: boolean, duration?: number | null): number | null {
  if (duration === null) return null;
  if (duration !== undefined) return Math.max(MIN_DURATION, duration);
  if (tone === "danger") return DANGER_DURATION;
  return hasAction || tone === "warning" ? LONG_DURATION : MIN_DURATION;
}

let counter = 0;

/** La notification déjà au centre que celle-ci répète (D-821). */
function repeated(items: NotificationRecord[], o: NotifyOptions, tone: NotificationTone): NotificationRecord | undefined {
  // Deux erreurs de même texte peuvent porter deux « Réessayer » différents : sans clé, elles restent séparées.
  if (o.dedupeKey === undefined && ((tone !== "danger" && tone !== "warning") || o.action || o.secondaryAction)) return undefined;
  return items.find(
    (i) => i.dedupeKey === o.dedupeKey && i.tone === tone && i.title === o.title && i.description === o.description && i.source === o.source && !(o.dedupeKey === undefined && i.action),
  );
}

export function createNotifications(options: NotificationsOptions = {}): Notifications {
  const toastQueue = new ToastTimers<ToastContent>({ maxVisibleToasts: MAX_VISIBLE_TOASTS });
  let items: NotificationRecord[] = (options.initial ?? []).slice(0, MAX_HISTORY);
  let waiting: number | null = null;
  const listeners = new Set<() => void>();
  /** Toasts ouverts, du plus ancien au plus récent : identifiant → clé React Aria et durée (`null` : jusqu'à fermeture). */
  const open = new Map<string, { key: string; timeout: number | null }>();

  const setItems = (next: NotificationRecord[]) => {
    items = next;
    options.onChange?.(items);
    for (const l of listeners) l();
  };

  const dismiss = (id: string) => {
    const entry = open.get(id);
    if (entry) toastQueue.close(entry.key);
  };

  return {
    toastQueue,
    notify(o) {
      const tone = o.tone ?? "info";
      const previous = o.history === false ? undefined : repeated(items, o, tone);
      const id = previous?.id ?? `n${Date.now().toString(36)}-${(counter++).toString(36)}`;
      if (o.history !== false) {
        const record: NotificationRecord = { id, title: o.title, tone, at: Date.now(), read: false };
        if (o.description !== undefined) record.description = o.description;
        if (o.source !== undefined) record.source = o.source;
        if (o.onOpen) record.onOpen = o.onOpen;
        if (o.action) record.action = o.action;
        if (o.secondaryAction) record.secondaryAction = o.secondaryAction;
        if (o.mark) record.mark = o.mark;
        if (o.dedupeKey !== undefined) record.dedupeKey = o.dedupeKey;
        if (previous && (tone === "danger" || tone === "warning")) record.count = (previous.count ?? 1) + 1;
        setItems([record, ...items.filter((i) => i !== previous)].slice(0, MAX_HISTORY));
      }
      if (o.toast !== false) {
        const content: ToastContent = { id, title: o.title, tone };
        if (o.description !== undefined) content.description = o.description;
        if (o.action) content.action = o.action;
        if (o.mark) content.mark = o.mark;
        const timeout = toastDuration(tone, Boolean(o.action), o.duration);
        // Encore à l'écran : la même carte compte une fois de plus et reprend tout son temps (D-821).
        const shown = open.get(id);
        if (shown && shown.timeout === timeout) {
          toastQueue.restart(shown.key, content);
          return id;
        }
        if (shown) toastQueue.close(shown.key);
        const key = toastQueue.add(content, {
          ...(timeout === null ? {} : { timeout }),
          onClose: () => open.delete(id),
        });
        open.set(id, { key, timeout });
        // Pile limitée : au-delà de trois, le plus ancien se ferme (D-154).
        // Un toast sans minuterie attend une réponse : il reste jusqu'à sa fermeture (D-820).
        // On ferme d'abord le plus ancien toast à minuterie, hors du nouveau toast, qui reste affiché.
        // Si les toasts plus anciens sont tous sans minuterie, le plus ancien se ferme ; il reste dans le centre.
        while (open.size > MAX_VISIBLE_TOASTS) {
          const older = [...open.entries()].filter(([k]) => k !== id);
          const [oldest, entry] = older.find(([, e]) => e.timeout !== null) ?? older[0]!;
          open.delete(oldest);
          toastQueue.close(entry.key);
        }
      }
      return id;
    },
    runAction(id, which = "action") {
      // Hors du centre (`history: false`, ou liste effacée) : l'action est encore sur le toast.
      const shown = which === "action" ? toastQueue.visibleToasts.find((t) => t.content.id === id)?.content.action : undefined;
      const chosen = items.find((i) => i.id === id)?.[which] ?? shown;
      if (!chosen) return;
      if (items.some((i) => i.id === id))
        setItems(
          items.map((i) => {
            if (i.id !== id) return i;
            const rest = { ...i, read: true };
            delete rest[which];
            return rest;
          }),
        );
      dismiss(id);
      chosen.onAction();
    },
    dismiss,
    remove(id) {
      setItems(items.filter((i) => i.id !== id));
    },
    clear() {
      setItems([]);
    },
    markRead(...ids) {
      const unread = (i: NotificationRecord) => !i.read && ids.includes(i.id);
      if (items.some(unread)) setItems(items.map((i) => (unread(i) ? { ...i, read: true } : i)));
      ids.forEach(dismiss);
    },
    markAllRead() {
      if (items.some((i) => !i.read)) setItems(items.map((i) => (i.read ? i : { ...i, read: true })));
    },
    getItems: () => items,
    setWaiting(count) {
      if (count === waiting) return;
      waiting = count;
      for (const l of listeners) l();
    },
    getWaiting: () => waiting,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Groupe les lignes par jour : « Aujourd'hui », « Hier », puis la date (D-158). */
export function groupByDay(
  list: NotificationRecord[],
  labels: { today: string; yesterday: string; date: (at: number) => string },
  now: number = Date.now(),
): { id: string; title: string; items: NotificationRecord[] }[] {
  const startOfDay = (t: number) => {
    const d = new Date(t);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  };
  const today = startOfDay(now);
  const groups: { id: string; title: string; items: NotificationRecord[] }[] = [];
  for (const item of list) {
    const day = startOfDay(item.at);
    const diff = Math.round((today - day) / 86_400_000);
    const title = diff <= 0 ? labels.today : diff === 1 ? labels.yesterday : labels.date(item.at);
    const id = `d${day}`;
    const last = groups[groups.length - 1];
    if (last && last.id === id) last.items.push(item);
    else groups.push({ id, title, items: [item] });
  }
  return groups;
}
