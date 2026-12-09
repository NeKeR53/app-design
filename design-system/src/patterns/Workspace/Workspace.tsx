/*
 * Zones d'une page : un centre, une zone à droite, une zone en bas (D-598). Spec : Workspace.spec.md.
 * Style « plat à filets » : une seule surface, des filets de 1 px entre les zones, qui servent de poignées.
 * Chaque zone a un en-tête facultatif (onglets ou titre à gauche, actions à droite) et un contenu libre.
 */
import {
  Children,
  createContext,
  isValidElement,
  memo,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MemoExoticComponent,
  type PointerEvent as ReactPointerEvent,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { cx, nativeFocusRing } from "../../lib/cx";
import { Plus, X, ZoneBottom, ZoneRight } from "../../icons";
import { IconButton } from "../../components/IconButton/IconButton";
import { Tabs, useTabPanelProps, type TabItem } from "../../components/Tabs/Tabs";
import { PageBarContext } from "../AppShell/PageBar";
import { JoinedPadContext, UnframedZoneContext, ZONE_FRAME } from "../AppShell/contentZone";

export type WorkspacePlacement = "center" | "right" | "bottom";

export interface WorkspaceZoneProps {
  /** Où va la zone. Le centre existe toujours ; la droite et le bas sont facultatifs. Une zone par emplacement. */
  placement: WorkspacePlacement;
  /** Nom de la zone : repère accessible, bouton d'affichage (« Afficher Aperçu »), poignée. */
  label: string;
  /** En-tête de la zone (défaut : `true`). `false` : le contenu occupe toute la zone, sans onglets ni actions. */
  header?: boolean;
  /** Titre de l'en-tête quand la zone n'a pas d'onglets. Défaut : `label`. */
  title?: string;
  /** Onglets de la zone, à gauche de l'en-tête. L'app rend le contenu de l'onglet choisi. */
  tabs?: TabItem[];
  selectedTab?: string;
  onTabChange?: (id: string) => void;
  /** Fermeture d'un onglet `closable` : l'app le retire de `tabs`. */
  onTabClose?: (id: string) => void;
  /** Bouton + après les onglets : l'app ajoute un onglet (un terminal, par exemple). */
  onTabAdd?: () => void;
  /** Actions de la zone, à droite de son en-tête : `IconButton`, `ActionBar zone="section"`. Pour son contenu seulement. */
  actions?: ReactNode;
  /**
   * Zones droite et bas. `toggle` (défaut) : un bouton carré dans la barre du haut l'affiche ou la masque, état mémorisé.
   * `fixed` : toujours affichée, sans bouton.
   */
  display?: "toggle" | "fixed";
  /** Ouverture pilotée par l'app (zone `toggle`) : `true` l'affiche, `false` la masque. Absent, l'état est mémorisé. */
  isOpen?: boolean;
  /** Appelée quand l'utilisateur affiche ou masque la zone (bouton, ×, `useWorkspace().open`). */
  onOpenChange?: (isOpen: boolean) => void;
  /** Affichée la première fois (défaut : `true`). Ensuite, le choix de l'utilisateur est mémorisé. */
  defaultOpen?: boolean;
  /** Le filet se tire pour changer la taille (défaut : `true`). `false` : simple filet. */
  resizable?: boolean;
  /** Taille de départ en px : largeur à droite (défaut 420), hauteur en bas (défaut 240). La taille réglée est mémorisée. */
  defaultSize?: number;
  /** Taille minimale en px (défaut : 280 à droite, 120 en bas). */
  minSize?: number;
  /** Contenu libre de la zone (de l'onglet choisi). */
  children?: ReactNode;
}

export interface WorkspaceProps {
  /** Clé de mémoire de la page : ouverture et taille de chaque zone y sont rangées. */
  id: string;
  /** Les zones : `Workspace.Zone`, une par emplacement, dans n'importe quel ordre. */
  children: ReactNode;
}

export interface WorkspaceControls {
  /** Affiche une zone `toggle` : depuis un élément d'une autre zone (une pièce jointe ouvre l'aperçu). */
  open: (placement: "right" | "bottom") => void;
  close: (placement: "right" | "bottom") => void;
  toggle: (placement: "right" | "bottom") => void;
  isOpen: (placement: "right" | "bottom") => boolean;
}

/** Repère de zone : `Workspace` lit ses props et dessine la zone. Rendu seul, il ne dessine rien. */
function ZoneMarker(props: WorkspaceZoneProps): ReactNode {
  void props;
  return null;
}
const Zone: MemoExoticComponent<(props: WorkspaceZoneProps) => ReactNode> = memo(ZoneMarker);
Zone.displayName = "Workspace.Zone";

const WorkspaceContext = createContext<WorkspaceControls | null>(null);

/** Commandes du `Workspace` parent : afficher une zone depuis un élément d'une autre (D-598). Hors d'un Workspace, `null`. */
export function useWorkspace(): WorkspaceControls | null {
  return useContext(WorkspaceContext);
}

const DEFAULTS = { right: { size: 420, min: 280 }, bottom: { size: 240, min: 120 } } as const;
/** Place que le centre garde à côté de la zone droite, et au-dessus de la zone bas. */
const CENTER_MIN_W = 360;
const CENTER_MIN_H = 160;
/** Sous cette largeur de Workspace, la zone droite passe au-dessus du centre, contre le bord droit. */
const FLOAT_BELOW = 720;
const KEY_STEP = 16;

function zonesOf(children: ReactNode): Partial<Record<WorkspacePlacement, WorkspaceZoneProps>> {
  const out: Partial<Record<WorkspacePlacement, WorkspaceZoneProps>> = {};
  Children.forEach(children, (child) => {
    if (isValidElement<WorkspaceZoneProps>(child) && child.type === Zone) out[child.props.placement] = child.props;
  });
  return out;
}

interface SideState {
  zone: WorkspaceZoneProps | undefined;
  open: boolean;
  setOpen: (open: boolean) => void;
  size: number;
  setSize: (size: number) => void;
}

function useSide(id: string, placement: "right" | "bottom", zone: WorkspaceZoneProps | undefined): SideState {
  const [stored, setStored] = useStoredState(`workspace:${id}:${placement}:open`, zone?.defaultOpen ?? true);
  const [size, setSize] = useStoredState<number | null>(`workspace:${id}:${placement}:size`, null);
  const fixed = zone?.display === "fixed";
  const open = Boolean(zone) && (fixed || (zone?.isOpen ?? stored));
  const setOpen = (next: boolean) => {
    if (!zone || fixed) return;
    if (zone.isOpen === undefined) setStored(next);
    zone.onOpenChange?.(next);
  };
  return { zone, open, setOpen, size: size ?? zone?.defaultSize ?? DEFAULTS[placement].size, setSize };
}

function WorkspaceView({ id, children }: WorkspaceProps) {
  const zones = zonesOf(children);
  const right = useSide(id, "right", zones.right);
  const bottom = useSide(id, "bottom", zones.bottom);
  const m = useMessages();
  const host = useContext(PageBarContext);
  // Contenu non encadré sous le bandeau d'AppShell (D-599) : les zones droite et bas sont des blocs encadrés, à 12 px du
  // centre ; l'écart sert de poignée (D-601, D-603).
  const unframed = useContext(UnframedZoneContext);
  // Accolé, contenu sans cadre (D-608) : la marge autour des blocs du centre ; les zones restent à filets.
  const joinedPad = useContext(JoinedPadContext);

  // Taille du Workspace lue par un ResizeObserver, jamais pendant le rendu (D-570) : bornes des zones et zone flottante.
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setBox((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const floating = box !== null && box.w < FLOAT_BELOW;
  const rightMax = box ? Math.max(zones.right?.minSize ?? DEFAULTS.right.min, box.w - CENTER_MIN_W) : Number.POSITIVE_INFINITY;
  const bottomMax = box ? Math.max(zones.bottom?.minSize ?? DEFAULTS.bottom.min, box.h - CENTER_MIN_H) : Number.POSITIVE_INFINITY;
  const rightSize = floating && box ? Math.min(right.size, box.w - 48) : Math.min(right.size, rightMax);
  const bottomSize = Math.min(bottom.size, bottomMax);
  const rightShown = Boolean(right.zone && right.open);
  const bottomShown = Boolean(bottom.zone && bottom.open);

  const sides = { right, bottom };
  const controls: WorkspaceControls = {
    open: (p) => sides[p].setOpen(true),
    close: (p) => sides[p].setOpen(false),
    toggle: (p) => sides[p].setOpen(!sides[p].open),
    isOpen: (p) => sides[p].open,
  };

  // Boutons d'affichage : dans la barre du haut d'AppShell, tout à droite ; zone bas puis zone droite (D-598).
  const toggles = (["bottom", "right"] as const)
    .filter((p) => sides[p].zone && sides[p].zone?.display !== "fixed")
    .map((p) => (
      <IconButton
        key={p}
        icon={p === "right" ? <ZoneRight className="shrink-0 in-data-selected:[--zone-fill:0.85]" /> : <ZoneBottom className="shrink-0 in-data-selected:[--zone-fill:0.85]" />}
        label={m.showZone(sides[p].zone!.label)}
        isSelected={sides[p].open}
        onChange={(next) => sides[p].setOpen(next)}
      />
    ));

  return (
    <WorkspaceContext.Provider value={controls}>
      {host?.slots.zones && toggles.length > 0 && createPortal(toggles, host.slots.zones)}
      <div ref={rootRef} data-workspace="" className="relative flex h-full min-h-0 min-w-0 bg-surface">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ZoneFrame
            zone={zones.center ?? { placement: "center", label: "", header: false }}
            inset={joinedPad ? "p-(--pad)" : unframed ? cx("pl-(--pad)", !(rightShown && !floating) && "pr-(--pad)", !bottomShown && "pb-(--pad)") : undefined}
          />
          {bottom.zone && bottom.open && (
            <>
              <Splitter
                orientation="horizontal"
                label={m.resizeZone(bottom.zone.label)}
                resizable={bottom.zone.resizable ?? true}
                size={bottomSize}
                min={bottom.zone.minSize ?? DEFAULTS.bottom.min}
                max={bottomMax}
                onSize={bottom.setSize}
                gap={unframed}
              />
              <ZoneFrame zone={bottom.zone} height={bottomSize} edge={unframed ? cx("border-t border-line", rightShown && !floating && "rounded-tr-lg border-r") : undefined} />
            </>
          )}
        </div>
        {right.zone && right.open && (
          <>
            {!floating && (
              <Splitter
                orientation="vertical"
                label={m.resizeZone(right.zone.label)}
                resizable={right.zone.resizable ?? true}
                size={rightSize}
                min={right.zone.minSize ?? DEFAULTS.right.min}
                max={rightMax}
                onSize={right.setSize}
                gap={unframed}
              />
            )}
            <ZoneFrame
              zone={right.zone}
              width={rightSize}
              floating={floating}
              boxed={unframed && !floating}
              inset={unframed && !floating ? "mr-(--pad) mb-(--pad)" : undefined}
              {...(floating && right.zone.display !== "fixed" ? { onClose: () => right.setOpen(false) } : {})}
            />
          </>
        )}
      </div>
    </WorkspaceContext.Provider>
  );
}

/** Une zone : en-tête facultatif, puis le contenu libre qui défile. */
function ZoneFrame({ zone, width, height, floating = false, boxed = false, inset, edge, onClose }: { zone: WorkspaceZoneProps; width?: number; height?: number; floating?: boolean; boxed?: boolean; inset?: string | undefined; edge?: string | undefined; onClose?: () => void }) {
  const style: CSSProperties | undefined = width !== undefined ? { width } : height !== undefined ? { height } : undefined;
  const m = useMessages();
  const tabsId = useId();
  const { tabs, selectedTab, onTabChange } = zone;
  const hasTabs = Boolean(tabs && tabs.length > 0 && selectedTab !== undefined && onTabChange);
  const panelProps = useTabPanelProps(hasTabs ? tabsId : undefined);
  const header = zone.header ?? true;
  const title = zone.title ?? zone.label;
  // Échap ferme la zone flottante, depuis l'intérieur (pas d'écouteur sur la fenêtre, D-569).
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (floating && onClose && e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      onClose();
    }
  };
  const center = zone.placement === "center";
  return (
    <section
      aria-label={zone.label || undefined}
      data-socle-zone={`workspace-${zone.placement}`}
      data-workspace-zone={zone.placement}
      onKeyDown={onKeyDown}
      style={center ? undefined : style}
      className={cx(
        "flex min-h-0 min-w-0 flex-col overflow-hidden bg-surface",
        center && "flex-1",
        // Sous le bandeau sans cadre : un bloc encadré sur ses quatre côtés (D-603).
        boxed && ZONE_FRAME,
        // Sous le bandeau sans cadre (D-606) : marges posées par le Workspace ; la zone du bas touche la sidebar et le
        // bas de la fenêtre, un filet en haut (et à droite près de la zone droite).
        inset,
        edge,
        zone.placement === "bottom" && "shrink-0",
        zone.placement === "right" && !floating && "shrink-0",
        floating && "absolute top-0 right-0 bottom-0 z-30 max-w-[calc(100%-48px)] border-l border-line shadow-lg",
      )}
    >
      {header && (
        <div data-zone-header="" className="flex h-9 shrink-0 items-end gap-1 border-b border-line pr-1.5 pl-3">
          {hasTabs ? (
            <div className="-mb-px flex min-w-0 flex-1 items-end">
              <Tabs
                id={tabsId}
                placement="content"
                pageTitle={zone.label}
                items={tabs!}
                selectedId={selectedTab!}
                onSelectionChange={onTabChange!}
                {...(zone.onTabClose ? { onClose: zone.onTabClose } : {})}
              />
              {zone.onTabAdd && (
                <span className="mb-0.5 ml-1 self-center">
                  <IconButton icon={<Plus />} label={m.newTab} onPress={zone.onTabAdd} />
                </span>
              )}
            </div>
          ) : (
            <h2 className="m-0 min-w-0 flex-1 self-center truncate text-md font-heading">{title}</h2>
          )}
          {(zone.actions || onClose) && (
            <div className="flex shrink-0 items-center gap-0.5 self-center">
              {zone.actions}
              {onClose && <IconButton icon={<X />} label={m.closeZone(zone.label)} onPress={onClose} />}
            </div>
          )}
        </div>
      )}
      <div {...panelProps} className={cx("socle-focus-scroll min-h-0 flex-1 overflow-auto", nativeFocusRing)}>
        {zone.children}
      </div>
    </section>
  );
}

/**
 * Filet entre deux zones (D-598). Redimensionnable : poignée `separator` atteignable au clavier (flèches, Début, Fin),
 * zone de prise de 7 px, filet `--accent` au survol et pendant le glisser. Sinon, simple filet.
 */
function Splitter({ orientation, label, resizable, size, min, max, onSize, gap = false }: {
  orientation: "vertical" | "horizontal";
  label: string;
  resizable: boolean;
  size: number;
  min: number;
  max: number;
  onSize: (size: number) => void;
  /** Écart de 12 px entre deux blocs encadrés, au lieu d'un filet (D-603). La poignée garde sa zone de prise. */
  gap?: boolean;
}) {
  const vertical = orientation === "vertical";
  const [dragging, setDragging] = useState(false);
  const thickness = gap ? (vertical ? "w-3" : "h-3") : vertical ? "w-px" : "h-px";
  if (!resizable) return <div aria-hidden className={cx("shrink-0", !gap && "bg-line", thickness)} />;
  const clamp = (v: number) => Math.round(Math.min(max, Math.max(min, v)));
  // Le glisser capture le pointeur : un relâché au-dessus d'une iframe ou hors de la fenêtre n'est pas perdu (D-402).
  const start = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const from = vertical ? e.clientX : e.clientY;
    const size0 = size;
    setDragging(true);
    const move = (ev: PointerEvent) => {
      if ((ev.buttons & 1) === 0) return end();
      onSize(clamp(size0 + (from - (vertical ? ev.clientX : ev.clientY))));
    };
    const end = () => {
      setDragging(false);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", end);
      handle.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("lostpointercapture", end);
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    // La zone est à droite ou en bas : flèche vers le centre l'agrandit.
    const grow = vertical ? "ArrowLeft" : "ArrowUp";
    const shrink = vertical ? "ArrowRight" : "ArrowDown";
    const next = e.key === grow ? size + KEY_STEP : e.key === shrink ? size - KEY_STEP : e.key === "Home" ? min : e.key === "End" ? max : null;
    if (next === null || !Number.isFinite(next)) return;
    e.preventDefault();
    onSize(clamp(next));
  };
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={vertical ? "vertical" : "horizontal"}
      aria-valuenow={Math.round(size)}
      aria-valuemin={min}
      {...(Number.isFinite(max) ? { "aria-valuemax": Math.round(max) } : {})}
      data-dragging={dragging || undefined}
      onPointerDown={start}
      onKeyDown={onKeyDown}
      className={cx(
        "group relative z-10 shrink-0 touch-none outline-none",
        !gap && "bg-line focus-visible:bg-focus",
        thickness,
        vertical ? "cursor-col-resize" : "cursor-row-resize",
      )}
    >
      <span
        aria-hidden
        className={cx(
          "absolute transition-colors duration-[var(--dur-fast)]",
          gap
            ? vertical
              ? "inset-y-0 left-[5px] w-0.5 rounded-full"
              : "inset-x-0 top-[5px] h-0.5 rounded-full"
            : vertical
              ? "inset-y-0 -left-[3px] w-[7px]"
              : "inset-x-0 -top-[3px] h-[7px]",
          "group-hover:bg-accent/40 group-data-dragging:bg-accent/60",
          gap && "group-focus-visible:bg-focus",
        )}
      />
    </div>
  );
}

/**
 * Zones d'une page (D-598) : un centre, une zone à droite, une zone en bas ; chacune avec un en-tête facultatif
 * (onglets, actions) et un contenu libre. Se place dans le contenu d'AppShell, à pleine hauteur.
 */
const WorkspaceMemo: MemoExoticComponent<(props: WorkspaceProps) => ReactNode> = memo(WorkspaceView);
WorkspaceMemo.displayName = "Workspace";

export const Workspace: typeof WorkspaceMemo & { Zone: typeof Zone } = Object.assign(WorkspaceMemo, { Zone });

