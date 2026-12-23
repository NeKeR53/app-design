/*
 * Région des toasts, sur le Toast de React Aria (D-150). Spec : Toast.spec.md.
 * Rendue une seule fois par `SocleProvider` quand il reçoit `notifications`.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type KeyboardEvent, type MemoExoticComponent, type PointerEvent, type ReactNode } from "react";
import {
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as RACToastContent,
  UNSTABLE_ToastRegion as RACToastRegion,
  Text,
  type QueuedToast,
} from "react-aria-components/Toast";
import { cx, focusRing } from "../../lib/cx";
import { MOTION_EASE, MOTION_MS, prefersLessMotion } from "../../lib/listMotion";
import { useMessages } from "../../provider/SocleProvider";
import type { SocleMessages } from "../../i18n/messages";
import { CircleAlert, CircleCheck, CircleInfo, AlertTriangle, X } from "../../icons";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import type { Notifications, NotificationTone, ToastContent } from "./notifications";

/** Icône et couleur de chaque ton (D-151, D-152). */
export function ToneIcon({ tone }: { tone: NotificationTone }) {
  const color = { success: "text-success", info: "text-info", warning: "text-warning", danger: "text-danger" }[tone];
  const Icon = { success: CircleCheck, info: CircleInfo, warning: AlertTriangle, danger: CircleAlert }[tone];
  return (
    <span className={cx("mt-0.5 inline-grid", color)}>
      <Icon />
    </span>
  );
}

/** Nom du ton, lu avant le titre (D-152). */
export function toneLabel(m: SocleMessages, tone: NotificationTone): string {
  return { success: m.toneSuccess, info: m.toneInfo, warning: m.toneWarning, danger: m.toneDanger }[tone];
}

/** Masqué à l'écran, lu par le lecteur d'écran. */
export function SrOnly({ children }: { children: ReactNode }) {
  return <span className="absolute -m-px h-px w-px overflow-hidden whitespace-nowrap [clip:rect(0,0,0,0)]">{children}</span>;
}

/** Nombre de fois d'une notification répétée, après son titre (D-821). */
export const Times: MemoExoticComponent<(props: { count: number | undefined }) => ReactNode> = memo(function Times({ count }) {
  const m = useMessages();
  return count === undefined ? null : <span className="font-normal text-fg-2 tabular-nums">{` ${m.notificationTimes(count)}`}</span>;
});

/** Carte : surface des menus, trait fin, rayon 12 px, ombre (D-151). */
const toastClass = cx(
  "pointer-events-auto grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2.5 rounded-lg border border-line bg-surface-raised py-2.5 pr-1.5 pl-3 font-sans text-md text-fg shadow-lg",
  focusRing,
);

/** Une fenêtre inactive ne prévient pas toujours : le focus peut être dans le cadre d'une page. Lu seulement tant qu'un toast est là. */
const FOCUS_CHECK = 500;
const LEAVE_MS = 180;

/**
 * Temps restant, autour de la croix (D-820). Deux moitiés d'anneau tournent derrière un cache : `transform` seul, fait
 * par le compositeur, sans rendu React ni nouveau dessin. Il suit la minuterie : mêmes départs, mêmes arrêts.
 */
function TimeRing({ toast, queue }: { toast: QueuedToast<ToastContent>; queue: Notifications["toastQueue"] }) {
  const held = useSyncExternalStore(queue.watch, queue.isHeld, queue.isHeld);
  const runs = () => queue.runs(toast.key);
  const run = useSyncExternalStore(queue.watch, runs, runs);
  return (
    <span key={run} aria-hidden="true" data-toast-time="" data-held={held || undefined} className="socle-toast-time" style={{ animationDuration: `${toast.timeout}ms` }}>
      <span>
        <i />
      </span>
      <span>
        <i />
      </span>
    </span>
  );
}

function ToastCard({ toast, notifications }: { toast: QueuedToast<ToastContent>; notifications: Notifications }) {
  const m = useMessages();
  const queue = notifications.toastQueue;
  // Le contenu change sans nouveau toast quand une erreur se répète (D-821).
  useSyncExternalStore(queue.watch, () => queue.runs(toast.key), () => 0);
  const count = useSyncExternalStore(
    notifications.subscribe,
    () => notifications.getItems().find((i) => i.id === toast.content.id)?.count,
    () => undefined,
  );
  // Après l'effet de React Aria, qui lance la minuterie : un effet de parent passe après celui de l'enfant.
  useEffect(() => queue.mounted(), [queue, toast.timer]);
  const c = toast.content;
  const close = () => queue.close(toast.key);
  const cross = <X size={14} />;
  return (
    <RACToast toast={toast} className={toastClass} data-tone={c.tone} data-key={toast.key}>
      {c.mark ? <span className="mt-px inline-grid">{c.mark}</span> : <ToneIcon tone={c.tone} />}
      <RACToastContent className="min-w-0 pt-px">
        <Text slot="title" className="block font-semibold break-words">
          <SrOnly>{`${toneLabel(m, c.tone)} : `}</SrOnly>
          {c.title}
          <Times count={count} />
        </Text>
        {c.description ? (
          <Text slot="description" className="mt-px block text-sm whitespace-pre-line text-fg-2 break-words">
            {c.description}
          </Text>
        ) : null}
      </RACToastContent>
      <div className="flex items-center gap-0.5">
        {c.action ? (
          // Ce qui reste jusqu'à la réponse montre son action en premier (D-820).
          <Button variant={toast.timeout === undefined ? "primary" : "secondary"} size="sm" onPress={() => notifications.runAction(c.id)}>
            {c.action.label}
          </Button>
        ) : null}
        <IconButton
          icon={
            toast.timeout === undefined ? (
              cross
            ) : (
              <span className="relative inline-grid place-items-center">
                <TimeRing toast={toast} queue={queue} />
                {cross}
              </span>
            )
          }
          label={m.closeNotification}
          tooltipPlacement="top"
          onPress={close}
        />
      </div>
    </RACToast>
  );
}

type Place = { card: HTMLElement; box: DOMRect };

/** Place de chaque carte, lue juste avant que la file change. */
function places(region: HTMLElement | null): Map<string, Place> {
  const found = new Map<string, Place>();
  for (const card of region?.querySelectorAll<HTMLElement>("[data-key]") ?? []) found.set(card.dataset.key!, { card, box: card.getBoundingClientRect() });
  return found;
}

/** Une carte partie s'efface vers le bord : une copie inerte joue la sortie, puis s'en va. */
function leave({ card, box }: Place, layer: HTMLElement) {
  const copy = card.cloneNode(true) as HTMLElement;
  for (const part of [copy, ...copy.querySelectorAll<HTMLElement>("[id],[role]")]) {
    part.removeAttribute("id");
    part.removeAttribute("role");
  }
  copy.querySelector("[data-toast-time]")?.remove();
  delete copy.dataset.key;
  copy.inert = true;
  Object.assign(copy.style, { position: "fixed", left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, pointerEvents: "none" });
  layer.append(copy);
  const motion = copy.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(16px)" }], { duration: LEAVE_MS, easing: "ease-in" });
  motion.onfinish = motion.oncancel = () => copy.remove();
}

export function ToastRegion({ notifications }: { notifications: Notifications }) {
  const m = useMessages();
  const queue = notifications.toastQueue;
  const region = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, Place>>(new Map());
  /** Carte sous la souris. Retirée du document, elle ne compte plus : le navigateur ne dit pas que la souris l'a quittée. */
  const under = useRef<Element | null>(null);

  const subscribe = useCallback(
    (changed: () => void) =>
      queue.subscribe(() => {
        before.current = places(region.current);
        changed();
      }),
    [queue],
  );
  const shown = () => queue.visibleToasts;
  const visible = useSyncExternalStore(subscribe, shown, shown);
  const some = visible.length > 0;

  // Le temps s'arrête sous la souris, au focus du clavier, et tant que la fenêtre est inactive (D-153, D-820). Un clic donne
  // aussi le focus à la carte : il ne compte pas, sinon le temps resterait arrêté après le départ de la souris.
  const hold = useCallback(() => {
    const el = region.current;
    const keyboard = () => Boolean(el?.matches(":focus-visible") || el?.querySelector(":focus-visible"));
    queue.hold(el !== null && (Boolean(under.current?.isConnected) || !document.hasFocus() || keyboard()));
  }, [queue]);

  useEffect(() => {
    if (!some) return;
    window.addEventListener("blur", hold);
    window.addEventListener("focus", hold);
    const check = setInterval(hold, FOCUS_CHECK);
    return () => {
      window.removeEventListener("blur", hold);
      window.removeEventListener("focus", hold);
      clearInterval(check);
      queue.hold(false);
    };
  }, [some, hold, queue]);

  // Entrée, sortie, et glissement des cartes qui restent (D-154, D-820).
  useLayoutEffect(() => {
    hold();
    const old = before.current;
    before.current = new Map();
    if (prefersLessMotion() || typeof document.body.animate !== "function") return;
    for (const [key, place] of old) if (!visible.some((t) => t.key === key) && layer.current) leave(place, layer.current);
    for (const [key, { card, box }] of places(region.current)) {
      const from = old.get(key)?.box;
      if (!from) card.animate([{ opacity: 0, transform: "translateY(12px)" }, {}], { duration: MOTION_MS, easing: MOTION_EASE });
      else if (from.top !== box.top) card.animate([{ transform: `translateY(${from.top - box.top}px)` }, {}], { duration: MOTION_MS, easing: MOTION_EASE });
    }
  }, [visible, hold]);

  // Échap ferme le toast qui a le focus, même depuis son action ou sa croix
  // (les événements clavier remontent jusqu'ici). Sur la croix, un premier Échap
  // ferme d'abord son info-bulle (React Aria).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    const card = (e.target as HTMLElement).closest<HTMLElement>('[role="alertdialog"][data-key]');
    if (card?.dataset.key) {
      e.preventDefault();
      queue.close(card.dataset.key);
    }
  };
  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const at = e.type === "pointerover" ? e.target : e.relatedTarget;
    under.current = e.pointerType !== "touch" && at instanceof Element ? at.closest("[data-key]") : null;
    hold();
  };
  // Le nouvel élément actif n'est connu qu'après l'événement.
  const onFocusMove = () => queueMicrotask(hold);

  return (
    <div className="contents" onKeyDown={onKeyDown} onPointerOver={onPointer} onPointerOut={onPointer} onFocus={onFocusMove} onBlur={onFocusMove}>
      <RACToastRegion
        ref={region}
        queue={queue}
        aria-label={m.notifications}
        // Le plus récent en bas (D-154) : la file met le plus récent en premier.
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[360px] flex-col-reverse print:hidden gap-2 outline-none max-tablet:right-2 max-tablet:bottom-18 max-tablet:left-2 max-tablet:w-auto"
      >
        {({ toast }) => <ToastCard toast={toast} notifications={notifications} />}
      </RACToastRegion>
      <div ref={layer} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50 print:hidden" />
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ToneIcon.displayName = "ToneIcon";
SrOnly.displayName = "SrOnly";
Times.displayName = "Times";
ToastRegion.displayName = "ToastRegion";
