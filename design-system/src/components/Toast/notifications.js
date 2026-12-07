/**
 * File de notifications de Socle (Toast.spec.md, NotificationCenter.spec.md).
 * Une seule file par app, créée par `createNotifications()` et passée à `SocleProvider`.
 * Elle alimente les toasts (moteur React Aria, D-150) et le centre de notifications (D-156).
 * Elle s'utilise aussi hors de React : `notifications.notify({...})`.
 */
import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components/Toast";
/** Toasts visibles en même temps (D-154). */
export const MAX_VISIBLE_TOASTS = 3;
/** Lignes gardées dans le centre (D-158). */
export const MAX_HISTORY = 100;
/** Durée minimale d'un toast (D-153). */
export const MIN_DURATION = 5_000;
/** Durée d'un toast selon D-153 ; `null` : jusqu'à fermeture. */
export function toastDuration(tone, hasAction, duration) {
    if (duration === null)
        return null;
    if (duration !== undefined)
        return Math.max(MIN_DURATION, duration);
    if (tone === "danger")
        return null;
    return hasAction ? 8_000 : MIN_DURATION;
}
let counter = 0;
export function createNotifications(options = {}) {
    const toastQueue = new ToastQueue({ maxVisibleToasts: MAX_VISIBLE_TOASTS });
    let items = (options.initial ?? []).slice(0, MAX_HISTORY);
    const listeners = new Set();
    /** Toasts ouverts, du plus ancien au plus récent : identifiant → clé React Aria et durée (`null` : jusqu'à fermeture). */
    const open = new Map();
    const setItems = (next) => {
        items = next;
        options.onChange?.(items);
        for (const l of listeners)
            l();
    };
    return {
        toastQueue,
        notify(o) {
            const id = `n${Date.now().toString(36)}-${(counter++).toString(36)}`;
            const tone = o.tone ?? "info";
            if (o.history !== false) {
                const record = { id, title: o.title, tone, at: Date.now(), read: false };
                if (o.description !== undefined)
                    record.description = o.description;
                if (o.source !== undefined)
                    record.source = o.source;
                if (o.onOpen)
                    record.onOpen = o.onOpen;
                setItems([record, ...items].slice(0, MAX_HISTORY));
            }
            if (o.toast !== false) {
                const content = { id, title: o.title, tone };
                if (o.description !== undefined)
                    content.description = o.description;
                if (o.action)
                    content.action = o.action;
                const timeout = toastDuration(tone, Boolean(o.action), o.duration);
                const key = toastQueue.add(content, {
                    ...(timeout === null ? {} : { timeout }),
                    onClose: () => open.delete(id),
                });
                open.set(id, { key, timeout });
                // Pile limitée : au-delà de trois, le plus ancien se ferme (D-154).
                // Un toast sans minuterie (une erreur) reste jusqu'à sa fermeture (D-153, WCAG 2.2.1) :
                // on ferme d'abord le plus ancien toast à minuterie, hors du nouveau toast, qui reste affiché.
                // Si les toasts plus anciens sont tous sans minuterie, le plus ancien se ferme ; il reste dans le centre.
                while (open.size > MAX_VISIBLE_TOASTS) {
                    const older = [...open.entries()].filter(([k]) => k !== id);
                    const [oldest, entry] = older.find(([, e]) => e.timeout !== null) ?? older[0];
                    open.delete(oldest);
                    toastQueue.close(entry.key);
                }
            }
            return id;
        },
        dismiss(id) {
            const entry = open.get(id);
            if (entry)
                toastQueue.close(entry.key);
        },
        remove(id) {
            setItems(items.filter((i) => i.id !== id));
        },
        clear() {
            setItems([]);
        },
        markAllRead() {
            if (items.some((i) => !i.read))
                setItems(items.map((i) => (i.read ? i : { ...i, read: true })));
        },
        getItems: () => items,
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}
/** Groupe les lignes par jour : « Aujourd'hui », « Hier », puis la date (D-158). */
export function groupByDay(list, labels, now = Date.now()) {
    const startOfDay = (t) => {
        const d = new Date(t);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    };
    const today = startOfDay(now);
    const groups = [];
    for (const item of list) {
        const day = startOfDay(item.at);
        const diff = Math.round((today - day) / 86_400_000);
        const title = diff <= 0 ? labels.today : diff === 1 ? labels.yesterday : labels.date(item.at);
        const id = `d${day}`;
        const last = groups[groups.length - 1];
        if (last && last.id === id)
            last.items.push(item);
        else
            groups.push({ id, title, items: [item] });
    }
    return groups;
}
