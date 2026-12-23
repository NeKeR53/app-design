/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : DropdownMenu.spec.md. D-514 : menu long filtrable, compteur par élément.
 * D-523 : menu en rangée d'icônes (`layout="icons"`).
 */
import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  memo,
  useContext,
  useEffect,
  useRef,
  useState,
  type MemoExoticComponent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { Key } from "react-aria-components";
import {
  Header,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  MenuSection as RACMenuSection,
  MenuTrigger,
  RootMenuTriggerStateContext,
  Separator,
  SubmenuTrigger,
} from "react-aria-components/Menu";
import { Text } from "react-aria-components/Text";
import { Autocomplete } from "react-aria-components/Autocomplete";
import { SearchField } from "react-aria-components/SearchField";
import { Input } from "react-aria-components/Input";
import { useFilter } from "react-aria-components/Autocomplete";
import { Popover, PopoverContext } from "react-aria-components/Popover";
import { Dialog as AriaDialog, DialogTrigger } from "react-aria-components/Dialog";
import { Spinner } from "../Spinner/Spinner";
import { Tooltip } from "../Tooltip/Tooltip";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { Check, ChevronRight } from "../../icons";
import { topLayerOf, PopoverTopLayer, TopLayer } from "../../lib/topLayer";
import { activateRow, setRowMenuOpen } from "../../lib/rowActivity";

/* ---------- Contexte : un menu réserve la colonne d'icônes si un de ses éléments en a une (D-047) ---------- */
const IconColumn = createContext(false);

function hasIcon(children: ReactNode): boolean {
  let found = false;
  Children.forEach(children, (child) => {
    if (found || !isValidElement<{ icon?: ReactNode; children?: ReactNode }>(child)) return;
    if (child.props.icon) found = true;
    else if (child.props.children && typeof child.props.children !== "string") found = hasIcon(child.props.children);
  });
  return found;
}

/** Styles partagés avec les listes flottantes de Socle (liste des vues de Tabs). */
export const popoverClass =
  "min-w-[200px] max-w-[320px] overflow-auto rounded-lg border border-line bg-surface-raised p-1 font-sans text-md text-fg shadow-md outline-none";

export const itemClass = cx(
  "flex h-(--row-h) cursor-default items-center gap-2 rounded-md px-2.5 outline-none select-none",
  "data-focused:bg-hover data-open:bg-hover data-disabled:opacity-40",
);

/* ---------- DropdownMenu ---------- */
/** Point d'ouverture d'un menu contextuel, en coordonnées de la fenêtre. */
export interface MenuPoint {
  x: number;
  y: number;
}

export interface DropdownMenuProps {
  /** Bouton qui ouvre le menu, le plus souvent un `IconButton`. Inutile avec `anchor`. */
  trigger?: ReactElement;
  /** Nom accessible du menu. */
  label: string;
  /** Titre en tête du menu : l'objet visé (D-327). */
  title?: string;
  /** Côté préféré ; il change si la place manque. */
  placement?: "bottom start" | "bottom end" | "top start" | "top end";
  /** Ancre sans bouton : un point (clic droit) ou un élément (D-327). Avec `isOpen` et `onOpenChange`. */
  anchor?: MenuPoint | RefObject<Element | null>;
  /** Ouverture pilotée par l'app. */
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * Champ de filtre en tête du menu (D-514). Défaut : dès 8 éléments. Les sections gardent leurs titres ;
   * « Aucun résultat » quand rien ne correspond.
   */
  searchable?: boolean;
  /**
   * `icons` : rangée d'icônes, nom et raccourci en info-bulle (D-523). Seulement si chaque élément a une icône et
   * qu'il y en a 6 au plus ; sinon, la liste. Sections, sous-menus et choix restent en liste.
   */
  layout?: "list" | "icons";
  /** `DropdownMenu.Item`, `DropdownMenu.Section`, `DropdownMenu.Separator`, `DropdownMenu.Submenu`. */
  children: ReactNode;
}

/** À partir de ce nombre d'éléments, le menu a son champ de filtre (D-514). */
const SEARCH_FROM = 8;

/** Nombre d'éléments du menu, sections comprises. */
function countItems(children: ReactNode): number {
  let n = 0;
  Children.forEach(children, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return;
    if (child.type === Item) n++;
    else if (child.type === Section || child.type === Fragment) n += countItems(child.props.children);
  });
  return n;
}

function isPoint(anchor: DropdownMenuProps["anchor"]): anchor is MenuPoint {
  return Boolean(anchor) && typeof (anchor as MenuPoint).x === "number";
}

function MenuBody({ label, title, children, onClose, searchable, isLoading = false }: { label: string; title?: string | undefined; children: ReactNode; onClose?: () => void; searchable?: boolean | undefined; isLoading?: boolean | undefined }) {
  const m = useMessages();
  const { contains } = useFilter({ sensitivity: "base" });
  const search = searchable ?? countItems(children) >= SEARCH_FROM;
  const menu = (
    <RACMenu
      aria-label={label}
      className="outline-none"
      {...(onClose ? { onClose, ...(search ? {} : { autoFocus: "first" as const }) } : {})}
      {...(search ? { renderEmptyState: () => <div className="px-2.5 py-1.5 text-fg-3">{isLoading ? m.loading : m.noResults}</div> } : {})}
    >
      {children}
    </RACMenu>
  );
  return (
    <IconColumn.Provider value={hasIcon(children)}>
      {title && <div className="truncate px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3">{title}</div>}
      {search ? (
        // Menu long (D-514) : le focus va au filtre ; les flèches parcourent les éléments restants, Entrée choisit.
        <Autocomplete filter={contains}>
          <SearchField aria-label={m.filterMenu} autoFocus className="sticky top-0 z-10 bg-surface-raised pb-1">
            <Input placeholder={m.filterPlaceholder} className="h-(--row-h) w-full rounded-md border border-line bg-field px-2.5 font-sans text-md text-fg outline-none placeholder:text-fg-3 focus:border-accent [&::-webkit-search-cancel-button]:hidden" />
          </SearchField>
          {menu}
        </Autocomplete>
      ) : (
        menu
      )}
    </IconColumn.Provider>
  );
}

/**
 * Menu ouvert depuis une ligne : `data-menu-open` sur la ligne (`[role="row"]`) tant qu'il est ouvert (D-569).
 * Les actions de la ligne restent visibles en lisant cet attribut, sans sélecteur `:has()` recalculé à chaque focus.
 */
function useRowMenuMark(isOpen: boolean, anchor: () => Element | null | undefined) {
  const read = useRef(anchor);
  read.current = anchor;
  useEffect(() => {
    if (!isOpen) return;
    const row = read.current()?.closest("[role=\"row\"]");
    if (!row) return;
    row.setAttribute("data-menu-open", "");
    setRowMenuOpen(row, true);
    return () => {
      row.removeAttribute("data-menu-open");
      setRowMenuOpen(row, false);
    };
  }, [isOpen]);
}

/** Dans un `MenuTrigger` : marque la ligne du déclencheur tant que le menu est ouvert. */
function RowMenuMark() {
  const state = useContext(RootMenuTriggerStateContext);
  const popover = useContext(PopoverContext) as { triggerRef?: RefObject<Element | null> } | null;
  useRowMenuMark(state?.isOpen ?? false, () => popover?.triggerRef?.current);
  return null;
}

export function DropdownMenu({ trigger, label, title, placement = "bottom start", anchor, isOpen, onOpenChange, searchable, layout = "list", children }: DropdownMenuProps) {
  const iconItems = layout === "icons" ? iconLayoutItems(children) : null;
  if (iconItems) {
    return (
      <IconMenu label={label} placement={placement} anchor={anchor} trigger={trigger} isOpen={isOpen} onOpenChange={onOpenChange} items={iconItems} />
    );
  }
  if (anchor) {
    return (
      <AnchoredMenu label={label} title={title} placement={placement} anchor={anchor} isOpen={isOpen ?? false} onOpenChange={onOpenChange} searchable={searchable}>
        {children}
      </AnchoredMenu>
    );
  }
  return (
    <LazyMenuTrigger isOpen={isOpen} onOpenChange={onOpenChange} trigger={trigger}>
      <Popover placement={placement} offset={4} containerPadding={8} className={popoverClass}>
        <MenuBody label={label} title={title} searchable={searchable}>
          {children}
        </MenuBody>
      </Popover>
    </LazyMenuTrigger>
  );
}

/**
 * Déclencheur de menu dont la fenêtre se monte à sa première ouverture, puis reste montée pour son fondu de sortie
 * (D-693) : une page compte beaucoup de menus fermés, presque tous jamais ouverts.
 */
function LazyMenuTrigger({ isOpen, onOpenChange, trigger, children }: { isOpen?: boolean | undefined; onOpenChange?: ((isOpen: boolean) => void) | undefined; trigger: ReactNode; children: ReactNode }) {
  const [seen, setSeen] = useState(false);
  return (
    <MenuTrigger
      {...(isOpen !== undefined ? { isOpen } : {})}
      onOpenChange={(open) => {
        if (open) setSeen(true);
        onOpenChange?.(open);
      }}
    >
      {trigger}
      <RowMenuMark />
      {seen || isOpen ? <PopoverTopLayer>{children}</PopoverTopLayer> : null}
    </MenuTrigger>
  );
}

/**
 * Usage interne (ligne `selects` de SettingsPage, D-452) : un menu qui s'ouvre toujours du côté demandé, sans se
 * retourner, et qui défile dans la place disponible ; son action de pied reste visible en bas (`MenuFooterItem`).
 * Non exporté par le paquet.
 */
export function PinnedMenu({
  trigger,
  label,
  placement,
  onOpenChange,
  searchable,
  isLoading,
  children,
}: Required<Pick<DropdownMenuProps, "trigger" | "label" | "placement">> & Pick<DropdownMenuProps, "children" | "onOpenChange" | "searchable"> & { isLoading?: boolean | undefined }) {
  return (
    <LazyMenuTrigger trigger={trigger} onOpenChange={onOpenChange}>
      <Popover placement={placement} shouldFlip={false} offset={4} containerPadding={8} className={popoverClass}>
        <MenuBody label={label} searchable={searchable} isLoading={isLoading}>
          {children}
        </MenuBody>
      </Popover>
    </LazyMenuTrigger>
  );
}

/** Usage interne : la suite de la liste arrive (D-852). Après les éléments connus, avant l'action de pied. Non exporté par le paquet. */
function MenuLoadingItemView() {
  const m = useMessages();
  return (
    <RACMenuItem textValue={m.loading} isDisabled className={cx(itemClass, "text-fg-3 data-disabled:opacity-100")}>
      <Spinner decorative />
      {m.loading}
    </RACMenuItem>
  );
}

export const MenuLoadingItem: MemoExoticComponent<() => ReactNode> = memo(MenuLoadingItemView);
MenuLoadingItem.displayName = "MenuLoadingItem";

/**
 * Usage interne : action de pied d'un `PinnedMenu`, collée en bas de la liste qui défile, sous un trait. Elle reste
 * un élément du menu (flèches, Entrée). Non exportée par le paquet.
 */
export function MenuFooterItem({ label, onAction }: { label: string; onAction: () => void }) {
  return (
    <RACMenuItem
      textValue={label}
      onAction={onAction}
      className={cx(
        itemClass,
        "sticky bottom-0 z-10 mt-1 bg-surface-raised shadow-[0_-5px_0_0_var(--surface-raised),0_4px_0_0_var(--surface-raised)] before:absolute before:inset-x-1 before:-top-[3px] before:border-t before:border-line",
      )}
    >
      {() => <ItemContent label={label} />}
    </RACMenuItem>
  );
}

/** DropdownMenu ouvert sans bouton, à un point ou contre un élément (D-327). */
function AnchoredMenu({
  label,
  title,
  placement,
  anchor,
  isOpen,
  onOpenChange,
  searchable,
  children,
}: Required<Pick<DropdownMenuProps, "label" | "placement" | "anchor" | "isOpen">> & Pick<DropdownMenuProps, "children"> & { title: string | undefined; onOpenChange: DropdownMenuProps["onOpenChange"]; searchable: boolean | undefined }) {
  const pointRef = useRef<HTMLSpanElement>(null);
  const point = isPoint(anchor) ? anchor : null;
  const close = useRef(onOpenChange);
  close.current = onOpenChange;

  // Ouvert à un point : un défilement ou un redimensionnement lui fait perdre son sens ; il se ferme (D-327).
  useEffect(() => {
    if (!isOpen || !point) return;
    const shut = (e: Event) => {
      if (e.type === "scroll" && e.target instanceof Element && e.target.closest("[role=menu]")) return;
      close.current?.(false);
    };
    window.addEventListener("scroll", shut, true);
    window.addEventListener("resize", shut);
    return () => {
      window.removeEventListener("scroll", shut, true);
      window.removeEventListener("resize", shut);
    };
  }, [isOpen, point]);

  const triggerRef = (point ? pointRef : anchor) as RefObject<Element | null>;
  useRowMenuMark(isOpen && !point, () => (point ? null : (anchor as RefObject<Element | null>).current));
  // Dans un <dialog> modal, le menu va dans ce dialog (D-486) : celui de l'élément visé, ou celui qui est sous le point.
  const layerAnchor = () => (point ? document.elementFromPoint(point.x, point.y) : (anchor as RefObject<Element | null>).current);
  return (
    <>
      {point &&
        isOpen &&
        createPortal(
          <span ref={pointRef} aria-hidden className="pointer-events-none fixed size-0" style={{ left: point.x, top: point.y }} />,
          topLayerOf(document.elementFromPoint(point.x, point.y)) ?? document.body,
        )}
      {(!point || isOpen) && (
        <TopLayer anchor={layerAnchor}>
          <Popover
            triggerRef={triggerRef}
            isOpen={isOpen}
            onOpenChange={(open) => onOpenChange?.(open)}
            placement={placement}
            offset={point ? 0 : 4}
            containerPadding={8}
            className={popoverClass}
          >
            <MenuBody label={label} title={title} onClose={() => onOpenChange?.(false)} searchable={searchable}>
              {children}
            </MenuBody>
          </Popover>
        </TopLayer>
      )}
    </>
  );
}

/* ---------- Menu en rangée d'icônes (D-523) ---------- */
/** Au plus 6 actions dans une rangée d'icônes (D-523). */
const ICON_MENU_MAX = 6;

/** Éléments d'une rangée d'icônes : des `Item` à icône seulement, 6 au plus ; sinon `null` (la liste). */
function iconLayoutItems(children: ReactNode): DropdownMenuItemProps[] | null {
  const out: DropdownMenuItemProps[] = [];
  let ok = true;
  Children.forEach(children, (child) => {
    if (!ok || !isValidElement<DropdownMenuItemProps>(child)) return;
    if (child.type === MenuSeparator) return;
    if (child.type !== Item || !child.props.icon) ok = false;
    else out.push(child.props);
  });
  if (!ok || out.length === 0 || out.length > ICON_MENU_MAX) return null;
  // L'action destructrice va en dernier (D-049).
  return [...out.filter((i) => !i.danger), ...out.filter((i) => i.danger)];
}

function IconMenu({
  label,
  placement,
  anchor,
  trigger,
  isOpen,
  onOpenChange,
  items,
}: {
  label: string;
  anchor: DropdownMenuProps["anchor"] | undefined;
  trigger: ReactElement | undefined;
  isOpen: boolean | undefined;
  onOpenChange: DropdownMenuProps["onOpenChange"] | undefined;
} & { placement: NonNullable<DropdownMenuProps["placement"]>; items: DropdownMenuItemProps[] }) {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = isOpen ?? ownOpen;
  const setOpen = (v: boolean) => {
    if (isOpen === undefined) setOwnOpen(v);
    onOpenChange?.(v);
  };
  const pointRef = useRef<HTMLSpanElement>(null);
  const point = isPoint(anchor) ? anchor : null;
  const row = (
    <Popover
      {...(anchor ? { triggerRef: (point ? pointRef : anchor) as RefObject<Element>, isOpen: open, onOpenChange: setOpen } : {})}
      placement={placement}
      offset={point ? 0 : 4}
      containerPadding={8}
      className="rounded-lg border border-line bg-surface-raised p-1 shadow-md outline-none"
    >
      <AriaDialog aria-label={label} className="outline-none">
        <IconRow label={label} items={items} onDone={() => setOpen(false)} />
      </AriaDialog>
    </Popover>
  );
  if (anchor)
    return (
      <>
        {point &&
          open &&
          createPortal(<span ref={pointRef} aria-hidden className="pointer-events-none fixed size-0" style={{ left: point.x, top: point.y }} />, document.body)}
        {open && <TopLayer anchor={() => (point ? document.elementFromPoint(point.x, point.y) : (anchor as RefObject<Element | null>).current)}>{row}</TopLayer>}
      </>
    );
  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      {trigger}
      <PopoverTopLayer>{row}</PopoverTopLayer>
    </DialogTrigger>
  );
}

/** Rangée `menu` horizontale : ← → Début Fin, Entrée ou Espace choisissent ; le focus va à la première action. */
function IconRow({ label, items, onDone }: { label: string; items: DropdownMenuItemProps[]; onDone: () => void }) {
  const [focus, setFocus] = useState(0);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => {
    refs.current[0]?.focus();
  }, []);
  const move = (i: number) => {
    const n = (i + items.length) % items.length;
    setFocus(n);
    refs.current[n]?.focus();
  };
  const choose = (item: DropdownMenuItemProps) => {
    if (item.isDisabled || item.disabledReason) return;
    onDone();
    item.onAction?.();
  };
  return (
    <div
      role="menu"
      aria-label={label}
      aria-orientation="horizontal"
      className="flex gap-0.5"
      onKeyDown={(e) => {
        const k = { ArrowRight: focus + 1, ArrowLeft: focus - 1, Home: 0, End: items.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault();
        move(k);
      }}
    >
      {items.map((item, i) => (
        <Tooltip key={item.label} content={item.disabledReason ? `${item.label} : ${item.disabledReason}` : item.label} {...(item.shortcut ? { shortcut: item.shortcut } : {})}>
          <button
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="menuitem"
            aria-label={item.label}
            tabIndex={i === focus ? 0 : -1}
            {...(item.isDisabled || item.disabledReason ? { "aria-disabled": true } : {})}
            onClick={() => choose(item)}
            className={cx(
              "inline-grid size-(--icon-btn) cursor-default place-items-center rounded-md border-0 bg-transparent outline-none hover:bg-hover focus-visible:bg-hover focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-focus aria-disabled:opacity-40",
              item.danger ? "text-danger" : "text-fg-2 hover:text-fg",
            )}
          >
            {item.icon}
          </button>
        </Tooltip>
      ))}
    </div>
  );
}

/* ---------- Appui long sur tactile (D-007) ---------- */
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 8;

export interface LongPressProps {
  onPointerDownCapture: (e: PointerEvent<Element>) => void;
  onPointerMoveCapture: (e: PointerEvent<Element>) => void;
  onPointerUpCapture: () => void;
  onPointerCancelCapture: () => void;
  onClickCapture: (e: MouseEvent<Element>) => void;
}

/**
 * Appui long au doigt ou au stylet : 500 ms sans bouger de plus de 8 px.
 * iOS Safari n'envoie pas `contextmenu` : cet appui long le remplace.
 * `onLongPress` rend `false` s'il n'a rien ouvert ; sinon l'appui en cours est annulé
 * (pas de sélection ni de clic au relâcher).
 */
export function useTouchLongPress(onLongPress: (target: Element, point: MenuPoint) => boolean | void): LongPressProps {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef<MenuPoint | null>(null);
  const swallowClick = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cancel = () => {
    clearTimeout(timer.current);
    start.current = null;
  };
  return {
    onPointerDownCapture: (e) => {
      cancel();
      swallowClick.current = false;
      // Souris exclue ; un appui venu d'un portail (le menu ouvert) ne compte pas.
      if (e.pointerType === "mouse" || e.button !== 0 || !e.currentTarget.contains(e.target as Node)) return;
      const point = { x: e.clientX, y: e.clientY };
      const target = e.target as Element;
      const { pointerId, pointerType } = e;
      start.current = point;
      timer.current = setTimeout(() => {
        start.current = null;
        if (onLongPress(target, point) === false) return;
        swallowClick.current = true;
        // Annule l'appui React Aria en cours : le relâcher ne sélectionne pas la ligne.
        target.ownerDocument.dispatchEvent(new globalThis.PointerEvent("pointercancel", { bubbles: true, pointerId, pointerType }));
      }, LONG_PRESS_MS);
    },
    onPointerMoveCapture: (e) => {
      const s = start.current;
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > LONG_PRESS_SLOP) cancel();
    },
    onPointerUpCapture: cancel,
    onPointerCancelCapture: cancel,
    onClickCapture: (e) => {
      if (!swallowClick.current) return;
      swallowClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

/** Maj+F10 ou la touche Menu (D-327). */
export const isContextMenuKey = (e: KeyboardEvent<Element>) => (e.key === "F10" && e.shiftKey) || e.key === "ContextMenu";

export interface RowMenuProps extends LongPressProps {
  onContextMenu: (e: MouseEvent<Element>) => void;
}

/**
 * Menu « … » d'une ligne (D-066) : clic droit, appui long, et `onKey` pour Maj+F10 ou la touche Menu.
 * Cherche le déclencheur `selector` dans la ligne (`role="row"`) visée et le presse.
 */
export function useRowMenu(selector = "[data-row-menu]"): { rowMenuProps: RowMenuProps; onKey: (e: KeyboardEvent<Element>) => boolean } {
  const open = (from: EventTarget | null) => {
    const row = from instanceof Element ? from.closest('[role="row"]') : null;
    // Actions montées seulement ligne active (D-571) : on l'active avant de chercher le bouton.
    if (row) activateRow(row);
    const trigger = row?.querySelector<HTMLElement>(selector);
    if (!trigger) return false;
    // Déjà ouvert (Android envoie aussi `contextmenu` après un appui long) : on ne le referme pas.
    if (trigger.getAttribute("aria-expanded") !== "true") trigger.click();
    return true;
  };
  const longPress = useTouchLongPress((target) => open(target));
  return {
    rowMenuProps: {
      ...longPress,
      onContextMenu: (e) => {
        if (open(e.target)) e.preventDefault();
      },
    },
    onKey: (e) => {
      if (!isContextMenuKey(e) || !open(e.target)) return false;
      e.preventDefault();
      e.stopPropagation();
      // Ouvert au clavier, le menu doit avoir le focus (Échap le ferme) : si la ligne l'a
      // repris, on le rend à la première entrée.
      const doc = (e.target as Element).ownerDocument;
      requestAnimationFrame(() => {
        if (doc.activeElement?.closest('[role="menu"]')) return;
        doc.querySelector<HTMLElement>('[role="menu"] [role="menuitem"]:not([aria-disabled="true"])')?.focus();
      });
      return true;
    },
  };
}

/* ---------- Menu contextuel : clic droit, appui long, Maj+F10, touche Menu (D-327, D-007) ---------- */
export interface ContextMenuTargetProps extends LongPressProps {
  onContextMenu: (e: MouseEvent<Element>) => void;
  onKeyDown: (e: KeyboardEvent<Element>) => void;
}

export interface ContextMenuState {
  /** À poser sur la zone : clic droit, appui long, Maj+F10 et touche Menu ouvrent le menu. */
  targetProps: ContextMenuTargetProps;
  /** À poser sur `DropdownMenu` : `anchor`, `isOpen`, `onOpenChange`. */
  menuProps: { anchor: MenuPoint; isOpen: boolean; onOpenChange: (isOpen: boolean) => void };
  /** Vrai quand le menu est ouvert. */
  isOpen: boolean;
}

/**
 * Branche un menu contextuel sur une zone : le menu s'ouvre au point du clic droit ou de l'appui long,
 * ou sous la zone avec Maj+F10 ou la touche Menu (D-327, D-007).
 */
export function useContextMenu(): ContextMenuState {
  const [point, setPoint] = useState<MenuPoint | null>(null);
  const longPress = useTouchLongPress((_, p) => setPoint(p));
  return {
    targetProps: {
      ...longPress,
      onContextMenu: (e) => {
        e.preventDefault();
        setPoint({ x: e.clientX, y: e.clientY });
      },
      onKeyDown: (e) => {
        if (!isContextMenuKey(e)) return;
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        setPoint({ x: r.left + 8, y: r.bottom });
      },
    },
    menuProps: { anchor: point ?? { x: 0, y: 0 }, isOpen: point !== null, onOpenChange: (open) => !open && setPoint(null) },
    isOpen: point !== null,
  };
}

/* ---------- Élément ---------- */
export interface DropdownMenuItemProps {
  label: string;
  /** Identifiant, obligatoire dans une section de choix. */
  id?: Key;
  onAction?: () => void;
  /** Icône facultative ; place réservée si une autre icône existe dans le menu (D-047). */
  icon?: ReactNode;
  /** Raccourci affiché à droite, par exemple "Mod+N" (D-048). */
  shortcut?: string;
  /** Action destructrice : rouge, à placer en dernier après un séparateur (D-049). */
  danger?: boolean;
  isDisabled?: boolean;
  /**
   * Inactif avec une raison : l'élément reste atteignable aux flèches (`aria-disabled`), le choisir ne fait rien
   * et laisse le menu ouvert ; la raison s'affiche sous le libellé et en est la description. Prime sur `isDisabled`.
   */
  disabledReason?: string;
  /** Compteur ou précision courte avant le raccourci, en `--fg-3` : « 12 » (D-514). */
  meta?: string | number;
}

/** Clés des éléments inactifs avec une raison, dans `children` : une section de choix ne les coche pas. */
function inactiveKeys(children: ReactNode, keys = new Set<Key>()): Set<Key> {
  Children.forEach(children, (child) => {
    if (!isValidElement<{ id?: Key; disabledReason?: string; children?: ReactNode }>(child)) return;
    if (child.props.disabledReason && child.props.id !== undefined) keys.add(child.props.id);
    else if (child.props.children && typeof child.props.children !== "string") inactiveKeys(child.props.children, keys);
  });
  return keys;
}

function ItemContent({ icon, label, shortcut, isSelected, selectable, hasSubmenu, danger, reason, meta }: {
  icon?: ReactNode;
  meta?: string | number | undefined;
  reason?: string | undefined;
  danger?: boolean | undefined;
  label: string;
  shortcut?: string | undefined;
  isSelected?: boolean;
  selectable?: boolean;
  hasSubmenu?: boolean;
}) {
  const iconColumn = useContext(IconColumn);
  const { isMac } = useSocle();
  const m = useMessages();
  return (
    <>
      {iconColumn && <span className={cx("inline-grid w-4 shrink-0 place-items-center", danger ? "text-danger" : "text-fg-2")}>{icon}</span>}
      {reason ? (
        <span className="flex min-w-0 flex-1 flex-col py-1">
          <Text slot="label" className="truncate">
            {label}
          </Text>
          <Text slot="description" className="text-sm text-fg-3">
            {reason}
          </Text>
        </span>
      ) : (
        <span className="min-w-0 flex-1 truncate">{label}</span>
      )}
      {meta !== undefined && meta !== "" && <span className="ml-2 shrink-0 text-sm text-fg-3 tabular-nums">{meta}</span>}
      {shortcut && <kbd className="ml-4 font-sans text-sm text-fg-3">{formatShortcut(shortcut, isMac, m)}</kbd>}
      {selectable && <span className="inline-grid w-4 shrink-0 place-items-center">{isSelected && <Check />}</span>}
      {hasSubmenu && <ChevronRight className="shrink-0 text-fg-3" />}
    </>
  );
}

function Item({ label, id, onAction, icon, shortcut, danger, isDisabled, disabledReason, meta }: DropdownMenuItemProps) {
  const { isMac } = useSocle();
  const off = Boolean(disabledReason);
  // React Aria ne transmet ni `aria-keyshortcuts` ni `aria-disabled` : on les pose sur l'élément.
  const attrs = shortcut || off
    ? {
        ref: (el: HTMLDivElement | null) => {
          if (!el) return;
          if (shortcut) el.setAttribute("aria-keyshortcuts", ariaShortcut(shortcut, isMac));
          if (off) el.setAttribute("aria-disabled", "true");
          else el.removeAttribute("aria-disabled");
        },
      }
    : {};
  return (
    <RACMenuItem
      textValue={label}
      className={cx(itemClass, danger && "text-danger", off && "h-auto min-h-(--row-h) opacity-40")}
      {...(id !== undefined ? { id } : {})}
      {...(onAction && !off ? { onAction } : {})}
      {...(isDisabled && !off ? { isDisabled } : {})}
      {...(off ? { shouldCloseOnSelect: false } : {})}
      {...attrs}
    >
      {({ isSelected, selectionMode, hasSubmenu }) => (
        <ItemContent icon={icon} label={label} shortcut={shortcut} isSelected={isSelected} selectable={selectionMode !== "none"} hasSubmenu={hasSubmenu} danger={danger} reason={disabledReason} meta={meta} />
      )}
    </RACMenuItem>
  );
}

/* ---------- Section ---------- */
export interface DropdownMenuSectionProps {
  title?: string;
  /** Section de choix : la coche s'affiche à droite (D-050). */
  selectionMode?: "single" | "multiple";
  selectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  children: ReactNode;
}

function Section({ title, selectionMode, selectedKeys, onSelectionChange, children }: DropdownMenuSectionProps) {
  // Un élément inactif garde son état coché : on annule son changement.
  const blocked = inactiveKeys(children);
  const before = new Set(selectedKeys ?? []);
  const filter = (keys: Set<Key>) => {
    if (blocked.size === 0) return keys;
    const next = new Set(keys);
    for (const k of blocked) {
      if (before.has(k)) next.add(k);
      else next.delete(k);
    }
    return next;
  };
  return (
    <RACMenuSection
      className="[&+&]:mt-1"
      {...(selectionMode ? { selectionMode } : {})}
      {...(selectedKeys ? { selectedKeys } : {})}
      {...(onSelectionChange ? { onSelectionChange: (k: "all" | Set<Key>) => onSelectionChange(filter(k === "all" ? new Set() : k)) } : {})}
    >
      {title && <Header className="px-2.5 pt-1.5 pb-0.5 text-sm text-fg-3">{title}</Header>}
      {children}
    </RACMenuSection>
  );
}

/* ---------- Séparateur ---------- */
function MenuSeparator() {
  return <Separator className="mx-1.5 my-1 border-t border-line" />;
}

/* ---------- Sous-menu, sur un seul niveau (D-051) ---------- */
export interface DropdownMenuSubmenuProps {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
}

function Submenu({ label, icon, children }: DropdownMenuSubmenuProps) {
  return (
    <SubmenuTrigger delay={200}>
      <RACMenuItem textValue={label} className={itemClass}>
        {({ hasSubmenu }) => <ItemContent icon={icon} label={label} hasSubmenu={hasSubmenu} />}
      </RACMenuItem>
      <PopoverTopLayer>
        <Popover offset={-2} crossOffset={-5} containerPadding={8} className={popoverClass}>
          <IconColumn.Provider value={hasIcon(children)}>
            <RACMenu aria-label={label} className="outline-none">
              {children}
            </RACMenu>
          </IconColumn.Provider>
        </Popover>
      </PopoverTopLayer>
    </SubmenuTrigger>
  );
}

DropdownMenu.Item = Item;
DropdownMenu.Section = Section;
DropdownMenu.Separator = MenuSeparator;
DropdownMenu.Submenu = Submenu;

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
DropdownMenu.displayName = "DropdownMenu";
PinnedMenu.displayName = "PinnedMenu";
MenuFooterItem.displayName = "MenuFooterItem";
Object.assign(Item, { displayName: "DropdownMenu.Item" });
Object.assign(Section, { displayName: "DropdownMenu.Section" });
Object.assign(MenuSeparator, { displayName: "DropdownMenu.Separator" });
Object.assign(Submenu, { displayName: "DropdownMenu.Submenu" });
