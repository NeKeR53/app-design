/*
 * Modal : modale avec titre, corps et pied d'actions. Spec : Modal.spec.md.
 * Moteur : ModalOverlay, Modal et Dialog de React Aria (D-008) : piège du focus,
 * retour du focus, page figée et reste de l'app masqué aux lecteurs d'écran.
 * Fenêtre déplaçable (D-516) : non modale, sans fond, dessinée par Socle (le reste de l'app reste utilisable).
 * Modale de travail `xl` (D-521) : barre d'outils sous le titre et panneau de détail à droite.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Dialog as AriaDialog } from "react-aria-components/Dialog";
import { Modal as RACModal, ModalOverlay } from "react-aria-components/Modal";
import { cx } from "../../lib/cx";
import { Maximize, Minimize, X } from "../../icons";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { SettingsZoneContext } from "../../lib/edgeZone";
import { IconButton } from "../IconButton/IconButton";
import { Badge, type StatusTone } from "../Badge/Badge";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { captureFocusOrigin, restoreFocusAfterClose, type FocusOrigin, type ReturnFocusTarget } from "./focusFallback";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "window";

export interface ModalProps {
  /** Ouverte ou fermée : l'app pilote la modale. */
  isOpen: boolean;
  /** Appelée avec `false` par Échap, le × et le clic hors (sauf refus, D-122). */
  onOpenChange: (isOpen: boolean) => void;
  /** Titre, et nom accessible. */
  title: string;
  /** Phrase sous le titre, annoncée avec lui. */
  description?: ReactNode;
  /** État de l'élément montré, en `Badge`, devant la description (D-661). */
  status?: { label: string; tone?: StatusTone };
  /**
   * Actions sur l'élément montré, en boutons à texte visibles sous le titre (D-661, zone `inline` d'`ActionBar`, D-662) :
   * l'action principale, puis 3 au plus ; le reste et les actions danger dans « … ».
   */
  actions?: ReadonlyArray<Action>;
  /** Une action de l'en-tête a échoué ; l'app affiche la notification (D-116). */
  onActionError?: (action: Action, error: unknown) => void;
  /** Après la réussite d'une action de l'en-tête. */
  onActionDone?: (action: Action) => void;
  /** Corps. */
  children?: ReactNode;
  /** Pied : des `Button`, « Annuler » puis l'action (D-124). */
  footer?: ReactNode;
  /** Taille (D-120) : `sm` 400 px, `md` 560 px, `lg` 800 px, `xl` 75 % de la fenêtre (1080 × 720 px au moins), sans marge (D-555).
   * `window` : toute la fenêtre, sans titre ni croix ; le contenu a sa barre et sa flèche de retour (`SettingsPage`, D-825). */
  size?: ModalSize;
  /** Action en cours : rien ne ferme la modale, le × est désactivé (D-122). */
  isBusy?: boolean;
  /**
   * Focus à la fermeture, à la place du déclencheur. Défaut : le déclencheur ; s'il a disparu,
   * l'élément suivant de sa collection, sinon le précédent, sinon la collection, sinon `main`.
   */
  returnFocusTo?: ReturnFocusTarget;
  /**
   * Fenêtre qu'on garde à côté (journal, aperçu) (D-516) : l'en-tête se glisse, Alt+Maj+flèches la déplacent au
   * clavier, sa position est mémorisée (`storageId`). Elle n'est pas modale : pas de fond, le reste de l'app reste
   * utilisable ; Échap la ferme quand le focus est dedans.
   */
  isMovable?: boolean;
  /** Bouton « Agrandir » / « Restaurer » dans l'en-tête ; double-clic sur l'en-tête aussi (D-516). */
  isMaximizable?: boolean;
  /**
   * S'ouvre agrandie, sur toute la fenêtre (D-536) : pour un outil de travail en modale (grille, tableur) qui a besoin
   * de toute la place. « Restaurer » la ramène à sa taille. Avec `isMaximizable`.
   */
  defaultMaximized?: boolean;
  /** Clé de mémoire de la position d'une fenêtre déplaçable. Défaut : le titre. */
  storageId?: string;
  /** Barre d'outils sous le titre (recherche, filtres, actions), comme la barre d'une page. Pour `xl` (D-521). */
  toolbar?: ReactNode;
  /** Panneau de détail à droite du corps, 360 px, le plus souvent un `Drawer`. Pour `xl` (D-521). */
  detail?: ReactNode;
  /**
   * Marge du corps (D-638). `standard` : la marge de `lg` (`--dlg-pad`), pour un contenu qui n'a pas la sienne
   * (formulaire, `ThemeEditor`). `none` : sans marge, pour un gabarit (`SettingsPage`), un tableau ou un aperçu qui
   * touche les bords. Défaut : `none` en `xl` (D-555), `standard` sinon.
   */
  bodyPadding?: "standard" | "none";
}

/* ---------- Pièces partagées avec la confirmation ---------- */

/** Fond : `--scrim`, 32 px de marge ; fondu en 260 ms à l'ouverture, 180 ms à la fermeture (D-014). */
export function overlayClass(size: ModalSize) {
  if (size === "window") return "fixed inset-0 z-50 flex";
  return cx(
    "fixed inset-0 z-50 flex items-center justify-center bg-scrim p-8",
    size === "lg" || size === "xl" ? "max-tablet:p-0" : "max-tablet:p-4",
    "data-entering:animate-[socle-fade_var(--dur-slow)_var(--ease)] data-exiting:animate-[socle-fade_var(--dur-base)_var(--ease)_reverse]",
  );
}

const widths: Record<Exclude<ModalSize, "window">, string> = {
  sm: "w-[400px]",
  md: "w-[560px]",
  lg: "w-[800px]",
  // 75 % de la fenêtre, qui suit son redimensionnement ; jamais moins de 1080 × 720 px si la fenêtre le permet (D-555).
  xl: "w-[max(75vw,min(1080px,100%))] h-[max(75vh,min(720px,100%))]",
};

/** Fenêtre : surface flottante, rayon 12 px (D-040) ; plein écran sur mobile pour `lg` et `xl` (D-121). */
export function modalClass(size: ModalSize) {
  if (size === "window")
    return "socle-box flex h-full w-full flex-col overflow-hidden bg-surface font-sans text-md text-fg outline-none data-entering:animate-[socle-window-in_var(--dur-slow)_var(--ease)] motion-reduce:data-entering:animate-none";
  return cx(
    "socle-box flex max-h-full max-w-full flex-col overflow-hidden rounded-lg border border-line bg-surface-raised font-sans text-md text-fg shadow-lg outline-none",
    widths[size],
    "max-tablet:w-full",
    (size === "lg" || size === "xl") && "max-tablet:h-full max-tablet:rounded-none max-tablet:border-0",
    "data-entering:animate-[socle-pop_var(--dur-slow)_var(--ease)]",
  );
}

/** Rebond quand une fermeture est refusée (D-122). */
export function nudge(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove("socle-nudge");
  void el.offsetWidth; // relance l'animation même sur deux refus rapprochés
  el.classList.add("socle-nudge");
}

/** Trait sous l'en-tête et au-dessus du pied, seulement quand le corps défile (D-123). */
function useScrollEdges(open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const top = el.scrollTop > 0;
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    setEdges((e) => (e.top === top && e.bottom === bottom ? e : { top, bottom }));
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
  }, [open, update]);
  return { ref, edges, update };
}

/**
 * Focus de repli (voir `focusFallback`) : note le déclencheur à l'ouverture (pendant le rendu, avant que
 * React Aria ne déplace le focus), puis l'applique après la fermeture. `windowRef` : la fenêtre de la modale.
 */
export function useFocusFallback(isOpen: boolean, windowRef: RefObject<HTMLElement | null>, returnFocusTo: ReturnFocusTarget | undefined) {
  const [origin, setOrigin] = useState<FocusOrigin | null>(() => (isOpen && typeof document !== "undefined" ? captureFocusOrigin() : null));
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setOrigin(captureFocusOrigin());
  }
  const target = useRef(returnFocusTo);
  useLayoutEffect(() => {
    target.current = returnFocusTo;
  });
  const opened = useRef(isOpen);
  useEffect(() => {
    const closing = opened.current && !isOpen;
    opened.current = isOpen;
    if (!closing || !origin) return;
    return restoreFocusAfterClose(origin, windowRef.current, target.current);
  }, [isOpen, origin, windowRef]);
}

/** `aria-busy` sur la modale : React Aria ne le transmet pas, on le pose sur l'élément. */
export function useAriaBusy(busy: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (busy) el.setAttribute("aria-busy", "true");
    else el.removeAttribute("aria-busy");
  });
  return ref;
}

/** Vrai pendant la frappe d'Échap : écouté en capture, remis à faux juste après. */
export function useEscapeFlag(open: boolean) {
  const flag = useRef(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      flag.current = true;
      setTimeout(() => (flag.current = false));
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open]);
  return flag;
}

const FIELD = "input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [role=combobox]:not([aria-disabled=true])";

/** Dernière façon d'agir de l'utilisateur, souris (ou doigt) ou clavier : elle décide du focus à l'ouverture (D-537). */
let lastModality: "pointer" | "keyboard" = "keyboard";
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", () => (lastModality = "pointer"), true);
  document.addEventListener("keydown", (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey) lastModality = "keyboard";
  }, true);
}

/**
 * Focus à l'ouverture (D-125, D-537) : `autoFocus` (déjà posé) ; ouverte au clavier, le premier champ du corps ;
 * ouverte à la souris, la fenêtre elle-même : rien n'apparaît sélectionné d'avance, Tab mène au premier champ.
 */
export function FocusFirstField({ body }: { body: RefObject<HTMLDivElement | null> }) {
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const dialog = el.closest<HTMLElement>("[role=dialog]");
    if (dialog && dialog.contains(document.activeElement) && document.activeElement !== dialog) return;
    if (lastModality === "pointer") {
      if (dialog && !dialog.contains(document.activeElement)) {
        if (!dialog.hasAttribute("tabindex")) dialog.setAttribute("tabindex", "-1");
        dialog.focus({ preventScroll: true });
      }
      return;
    }
    el.querySelector<HTMLElement>(FIELD)?.focus();
  }, [body]);
  return null;
}

export function Modal({
  isOpen,
  onOpenChange,
  title,
  description,
  status,
  actions,
  onActionError,
  onActionDone,
  children,
  footer,
  size = "md",
  isBusy = false,
  returnFocusTo,
  isMovable = false,
  isMaximizable = false,
  defaultMaximized = false,
  storageId,
  toolbar,
  detail,
  bodyPadding,
}: ModalProps) {
  const m = useMessages();
  const id = useId();
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusFallback(isOpen, modalRef, returnFocusTo);
  const edited = useRef(false);
  const busy = useRef(isBusy);
  busy.current = isBusy;
  const { ref: bodyRef, edges, update } = useScrollEdges(isOpen);

  // Une nouvelle ouverture repart sans saisie.
  useEffect(() => {
    if (isOpen) edited.current = false;
  }, [isOpen]);

  const close = useCallback(() => {
    if (busy.current) return nudge(modalRef.current);
    onOpenChange(false);
  }, [onOpenChange]);

  // Clic hors (React Aria, `isDismissable`) : refusé si une saisie a commencé ou si une action est en cours (D-122).
  const onOverlayChange = (open: boolean) => {
    if (open) return onOpenChange(true);
    if (escape.current) return close();
    if (busy.current || edited.current) return nudge(modalRef.current);
    onOpenChange(false);
  };

  // Échap passe par React Aria (qui ne ferme que la modale la plus haute, et laisse un menu ou une liste se fermer d'abord).
  // Le drapeau distingue Échap du clic hors : Échap ferme même après une saisie (D-122).
  const escape = useEscapeFlag(isOpen);
  const dialogRef = useAriaBusy(isBusy);

  // Un réglage appliqué tout de suite (SettingsPage) n'est pas une saisie à protéger (D-208).
  const markEdited = (e: { target: EventTarget }) => {
    if (e.target instanceof Element && e.target.closest("[data-socle-immediate]")) return;
    edited.current = true;
  };
  const isWindow = size === "window";
  const flush = size === "xl" || isWindow;
  const hasActions = Boolean(actions && actions.some((a) => !a.isHidden));
  const padded = (bodyPadding ?? (flush ? "none" : "standard")) === "standard";
  const [maximized, setMaximized] = useState(isMaximizable && defaultMaximized);
  useEffect(() => {
    setMaximized(isOpen && isMaximizable && defaultMaximized);
  }, [isOpen, isMaximizable, defaultMaximized]);
  const toggleMax = () => isMaximizable && setMaximized((v) => !v);
  const drag = useRef<((e: PointerEvent<HTMLElement>) => void) | null>(null);

  const content = (
          <div className="flex min-h-0 flex-1 flex-col" onInputCapture={markEdited} onChangeCapture={markEdited}>
          {!isWindow && <header
            onPointerDown={(e) => drag.current?.(e)}
            onDoubleClick={(e) => {
              if (!(e.target as Element).closest("button")) toggleMax();
            }}
            className={cx(
              "flex shrink-0 items-start gap-2 pt-(--dlg-pad) pr-[calc(var(--dlg-pad)-8px)] pb-2 pl-(--dlg-pad)",
              (flush || edges.top || Boolean(toolbar) || hasActions) && "border-b border-line",
              hasActions && "pb-3",
              flush && "pb-3",
              isMovable && !maximized && "cursor-move select-none",
            )}
          >
            <div className="min-w-0 flex-1 pt-0.5">
              <h2 id={`${id}-title`} className="m-0 text-lg leading-[1.35] font-heading [overflow-wrap:anywhere]">
                {title}
              </h2>
              {(description || status) && (
                // L'état de l'élément devant sa description, sur la même ligne (D-661).
                <div id={`${id}-desc`} className={cx("mt-1 text-fg-2", status && "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1")}>
                  {status && <Badge {...(status.tone ? { tone: status.tone } : {})}>{status.label}</Badge>}
                  {status && description ? <span className="min-w-0">{description}</span> : description}
                </div>
              )}
              {hasActions && (
                // Boutons visibles sous le titre (D-661, D-662) : rien au survol.
                <div className="mt-3" onPointerDown={(e) => e.stopPropagation()}>
                  <ActionBar actions={actions ?? []} zone="inline" subject={title} {...(onActionError ? { onError: onActionError } : {})} {...(onActionDone ? { onDone: onActionDone } : {})} />
                </div>
              )}
            </div>
            {isMaximizable && (
              <IconButton
                icon={maximized ? <Minimize /> : <Maximize />}
                label={maximized ? m.restoreWindow : m.maximizeWindow}
                onPress={toggleMax}
                tooltipPlacement="bottom"
              />
            )}
            <IconButton icon={<X />} label={m.close} onPress={close} isDisabled={isBusy} tooltipPlacement="bottom" />
          </header>}
          {toolbar && (
            // Barre d'outils de la modale de travail (D-521) : comme la barre d'une page.
            <div role="toolbar" aria-label={title} className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-(--dlg-pad) py-2">
              {toolbar}
            </div>
          )}
          <div className="flex min-h-0 flex-1">
          {children !== undefined && (
            <div
              ref={bodyRef}
              onScroll={update}
              data-dialog-body=""
              className={cx("socle-focus-scroll min-h-0 flex-1 overflow-auto overscroll-contain", padded && "flex flex-col gap-3 px-(--dlg-pad) pt-2 pb-(--dlg-pad)")}
            >
              <FocusFirstField body={bodyRef} />
              {/* Le corps a sa propre marge : une `ListPage` y garde la sienne, même ouverte d'une rubrique pleine (D-671). */}
              <SettingsZoneContext.Provider value={false}>{children}</SettingsZoneContext.Provider>
            </div>
          )}
          {detail && (
            // Panneau de détail dans la modale (D-521) : même place et même largeur que dans AppShell.
            <aside aria-label={m.detailPanel} className="flex w-[360px] shrink-0 flex-col overflow-auto border-l border-line max-tablet:hidden">
              {detail}
            </aside>
          )}
          </div>
          {footer && (
            <footer
              className={cx(
                "flex shrink-0 flex-wrap items-center justify-end gap-2 px-(--dlg-pad) py-3",
                edges.bottom && "border-t border-line",
                "max-tablet:[&>*]:flex-1",
              )}
            >
              {footer}
            </footer>
          )}
          </div>
  );

  if (isMovable) {
    return (
      <MovableWindow
        isOpen={isOpen}
        size={size}
        maximized={maximized}
        storageKey={`modal:${storageId ?? title}:position`}
        labelledBy={`${id}-title`}
        describedBy={description || status ? `${id}-desc` : undefined}
        windowRef={modalRef}
        dragRef={drag}
        onEscape={close}
        isBusy={isBusy}
      >
        {content}
      </MovableWindow>
    );
  }
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOverlayChange} isDismissable className={overlayClass(size)}>
      <RACModal ref={modalRef} className={cx(modalClass(size), maximized && "h-full! w-full!")}>
        <AriaDialog
          {...(isWindow ? { "aria-label": title } : { "aria-labelledby": `${id}-title` })}
          {...(!isWindow && (description || status) ? { "aria-describedby": `${id}-desc` } : {})}
          ref={dialogRef}
          className="flex min-h-0 flex-1 flex-col outline-none"
        >
          {/* Repère la saisie pour le clic hors (D-122). */}
          {content}
        </AriaDialog>
      </RACModal>
    </ModalOverlay>
  );
}

interface Point {
  x: number;
  y: number;
}

/** Marge gardée entre la fenêtre et les bords de l'écran. */
const EDGE = 8;
/** Pas d'un déplacement au clavier (Alt+Maj+flèches). */
const KEY_STEP = 16;

/**
 * Fenêtre déplaçable, non modale (D-516) : au premier plan, sans fond ; le focus y va à l'ouverture et revient au
 * déclencheur à la fermeture ; la position, gardée dans l'écran, est mémorisée.
 */
function MovableWindow({
  isOpen,
  size,
  maximized,
  storageKey,
  labelledBy,
  describedBy,
  windowRef,
  dragRef,
  onEscape,
  isBusy,
  children,
}: {
  isOpen: boolean;
  size: ModalSize;
  maximized: boolean;
  storageKey: string;
  labelledBy: string;
  describedBy: string | undefined;
  windowRef: RefObject<HTMLDivElement | null>;
  dragRef: RefObject<((e: PointerEvent<HTMLElement>) => void) | null>;
  onEscape: () => void;
  isBusy: boolean;
  children: ReactNode;
}) {
  const [stored, setStored] = useStoredState<Point | null>(storageKey, null);
  const [pos, setPos] = useState<Point | null>(stored);
  const clamp = (p: Point): Point => {
    const el = windowRef.current;
    const w = el?.offsetWidth ?? 0;
    const h = el?.offsetHeight ?? 0;
    return {
      x: Math.round(Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, p.x))),
      y: Math.round(Math.max(EDGE, Math.min(window.innerHeight - h - EDGE, p.y))),
    };
  };
  // Première ouverture : centrée ; ensuite, la position mémorisée, ramenée dans l'écran.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const el = windowRef.current;
    if (!el) return;
    setPos(clamp(stored ?? { x: (window.innerWidth - el.offsetWidth) / 2, y: (window.innerHeight - el.offsetHeight) / 2 }));
    // Focus à l'ouverture : premier champ, sinon la fenêtre.
    const field = el.querySelector<HTMLElement>(FIELD);
    (field ?? el).focus();
  }, [isOpen]);
  dragRef.current = (e) => {
    if (maximized || e.button !== 0 || (e.target as Element).closest("button")) return;
    const el = windowRef.current;
    if (!el || !pos) return;
    e.preventDefault();
    const start = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    let last = pos;
    const move = (ev: globalThis.PointerEvent) => {
      last = clamp({ x: ev.clientX - start.x, y: ev.clientY - start.y });
      setPos(last);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setStored(last);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      if (!isBusy) onEscape();
      return;
    }
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!d || !e.altKey || !e.shiftKey || maximized || !pos) return;
    e.preventDefault();
    const next = clamp({ x: pos.x + d[0]! * KEY_STEP, y: pos.y + d[1]! * KEY_STEP });
    setPos(next);
    setStored(next);
  };
  if (!isOpen || typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={windowRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={labelledBy}
      {...(describedBy ? { "aria-describedby": describedBy } : {})}
      {...(isBusy ? { "aria-busy": true } : {})}
      tabIndex={-1}
      data-movable=""
      onKeyDown={onKeyDown}
      className={cx(modalClass(size), "fixed z-50", maximized && "inset-2 h-auto! w-auto!")}
      style={maximized ? undefined : { left: pos?.x ?? 0, top: pos?.y ?? 0, visibility: pos ? "visible" : "hidden" }}
    >
      {children}
    </div>,
    document.body,
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
FocusFirstField.displayName = "FocusFirstField";
Modal.displayName = "Modal";
