/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Tabs.spec.md. D-512 : onglets dans le contenu, compteur et menu par onglet.
 * D-780 : style « Fond », sans filet ni trait ; le fond choisi glisse ; pas de barre pour une seule vue.
 */
import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type KeyboardEvent,
  type MemoExoticComponent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { Tab, TabList, Tabs as RACTabs } from "react-aria-components/Tabs";
import { Button } from "react-aria-components/Button";
import { Dialog as AriaDialog, DialogTrigger } from "react-aria-components/Dialog";
import { GridList, GridListItem } from "react-aria-components/GridList";
import { Popover } from "react-aria-components/Popover";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, insetFocusRing, nativeFocusRing } from "../../lib/cx";
import { Check, ChevronDown, X } from "../../icons";
import { IconButton } from "../IconButton/IconButton";
import { DropdownMenu, isContextMenuKey, itemClass, popoverClass } from "../DropdownMenu/DropdownMenu";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { PopoverTopLayer } from "../../lib/topLayer";

export interface TabItem {
  id: string;
  label: string;
  /** Vue ouverte depuis un élément : elle se ferme (D-021). Les vues de la page sont fixes. */
  closable?: boolean;
  /** Vue modifiée, non enregistrée : un point remplace le × (le × revient au survol et au focus) ; nom « … (modifié) » (D-349). */
  isDirty?: boolean;
  /** Compteur ou précision courte après le libellé, en `--fg-3` : « 12 » (D-512). Lu avec le libellé. */
  meta?: string | number;
  /**
   * Menu de l'onglet (D-512) : un chevron après le libellé l'ouvre ; aussi le clic droit, Maj+F10 et la touche Menu
   * sur l'onglet. `items` : `DropdownMenu.Item`, `DropdownMenu.Section`, `DropdownMenu.Separator`.
   */
  menu?: { label: string; items: ReactNode };
}

export interface TabsProps {
  /**
   * Vues de la page (D-021). La barre n'existe qu'à partir de deux vues (D-780). Une vue seule ne montre rien, sauf si
   * elle se ferme, a un menu ou est modifiée : son nom et ses boutons restent, sans onglet.
   */
  items: TabItem[];
  selectedId: string;
  onSelectionChange: (id: string) => void;
  /**
   * Demande de fermeture d'une vue fermable. L'app retire l'onglet de `items`, tout de suite ou
   * après une confirmation ; renvoyer `false` annule. La vue voisine ne s'active qu'une fois
   * l'onglet actif retiré.
   */
  onClose?: (id: string) => void | boolean;
  /** Nom de la page, pour le nom accessible : « Vues de la page Documents ». */
  pageTitle: string;
  /**
   * Relie les onglets à la zone de contenu : même valeur que `tabs` sur `TabPanel`.
   * Sans lui, pas de lien `aria-controls` / `aria-labelledby`.
   */
  id?: string;
  /**
   * `bar` (défaut) : vues de la page, dans la barre du haut. `content` : onglets dans le contenu ou dans une zone ;
   * même rendu et même clavier, sans les raccourcis Mod+1 à 9 (réservés aux vues de la page) (D-512, D-780).
   * Le nom accessible est alors `pageTitle` tel quel.
   */
  placement?: "bar" | "content";
}

/*
 * Lien entre Tabs et TabPanel (rôle `tabpanel`, Tabs.spec.md). Les onglets sont dans la
 * barre supérieure et le contenu dans `main` : pas de parent commun pour un contexte.
 * Tabs publie les identifiants que React Aria donne à l'onglet actif (son `id` et son
 * `aria-controls`) ; TabPanel les reprend.
 */
interface PanelLink {
  tab: string;
  panel: string;
}
const links = new Map<string, PanelLink>();
const listeners = new Set<() => void>();
function publish(key: string, link: PanelLink | undefined) {
  const old = links.get(key);
  if (old?.tab === link?.tab && old?.panel === link?.panel) return;
  if (link) links.set(key, link);
  else links.delete(key);
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export interface TabPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "id" | "aria-labelledby"> {
  /** Valeur de `id` sur le `Tabs` qui pilote ce contenu. */
  tabs: string;
}

/**
 * Attributs de la zone de contenu de la vue active (rôle `tabpanel`, nommée par l'onglet
 * actif), à poser sur l'élément qui l'affiche. Sans `tabs`, ou sans barre d'onglets (une seule vue, D-780), ne rend rien.
 */
export function useTabPanelProps(tabs: string | undefined): HTMLAttributes<HTMLElement> {
  const link = useSyncExternalStore(subscribe, () => (tabs ? links.get(tabs) : undefined), () => undefined);
  return link ? { role: "tabpanel", id: link.panel, "aria-labelledby": link.tab } : {};
}

function TabPanelView({ tabs, children, ...rest }: TabPanelProps) {
  return (
    <div {...rest} {...useTabPanelProps(tabs)}>
      {children}
    </div>
  );
}

/** Onglet (D-780) : 28 px de haut, sans filet ni trait ; le fond de l'onglet actif est dans INDICATOR. */
const tabClass = cx(
  // socle-tab : onglet actif souligné si le thème le demande (tabs « underline », D-337).
  "socle-tab group relative flex h-[round(calc(28px*var(--text-scale,1)),1px)] max-w-[200px] shrink-0 cursor-default items-center rounded-md pl-[9px] text-md font-medium text-fg-2 select-none",
  "data-hovered:bg-hover data-hovered:text-fg",
  "data-selected:font-semibold data-selected:text-fg data-selected:data-hovered:bg-transparent",
  insetFocusRing,
);

/**
 * Fond de l'onglet actif (D-780), derrière tous les libellés (`isolate` sur la liste). Caché par le thème « underline »
 * (D-337). Un simple élément, pas `SelectionIndicator` : celui de React Aria monte trois composants par onglet.
 */
const INDICATOR =
  "pointer-events-none absolute inset-y-0 left-0 -z-1 hidden w-full rounded-md bg-selected group-data-selected:block [[data-tabs=underline]_&]:hidden!";

/**
 * Le fond glisse de l'ancien onglet au nouveau en 240 ms. Les deux sont mesurés une seule fois, au changement : ni
 * écouteur, ni état React. Un glissement en cours repart d'où il est.
 */
function useSlidingTab(list: RefObject<HTMLElement | null>, selectedId: string) {
  const last = useRef<string | null>(null);
  const running = useRef<{ mark: HTMLElement; move: Animation } | null>(null);
  useLayoutEffect(() => {
    const from = last.current;
    last.current = selectedId;
    if (from === null || from === selectedId) return;
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tabOf = (id: string) => list.current?.querySelector(`[data-tab-id="${CSS.escape(id)}"]`)?.closest<HTMLElement>('[role="tab"]');
    // Mesuré avant que React Aria ne déplace la sélection : le fond en route est encore affiché.
    const start = (running.current?.move.playState === "running" ? running.current.mark : tabOf(from))?.getBoundingClientRect();
    // Les onglets de React Aria arrivent dans un second rendu, synchrone : la micro-tâche passe après lui, avant l'affichage.
    queueMicrotask(() => {
      const tab = tabOf(selectedId);
      const mark = tab?.querySelector<HTMLElement>("[data-tab-mark]");
      if (!start?.width || !tab || !mark || typeof mark.animate !== "function" || last.current !== selectedId) return;
      const end = tab.getBoundingClientRect();
      running.current?.move.cancel();
      const move = mark.animate(
        [
          { transform: `translateX(${start.left - end.left}px)`, width: `${start.width}px` },
          { transform: "none", width: `${end.width}px` },
        ],
        { duration: 240, easing: "cubic-bezier(.22,1,.3,1)" },
      );
      running.current = { mark, move };
    });
  }, [list, selectedId]);
}

/** Chevron qui ouvre le menu d'un onglet (D-512) : hors de l'ordre de tabulation, comme le ×. */
function TabMenu({ tab, isFocusable = false }: { tab: TabItem; isFocusable?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  if (!tab.menu) return null;
  return (
    <>
      <button
        ref={ref}
        type="button"
        tabIndex={isFocusable ? 0 : -1}
        data-tab-menu=""
        aria-label={tab.menu.label}
        aria-haspopup="menu"
        aria-expanded={open}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={cx(buttonReset, "ml-0.5 inline-grid size-5 shrink-0 place-items-center rounded-sm text-fg-3 hover:bg-field hover:text-fg aria-expanded:bg-field", isFocusable && nativeFocusRing)}
      >
        <ChevronDown size={12} />
      </button>
      <DropdownMenu label={tab.menu.label} title={tab.label} anchor={ref} isOpen={open} onOpenChange={setOpen}>
        {tab.menu.items}
      </DropdownMenu>
    </>
  );
}

/** × d'un onglet : hors de l'ordre de tabulation, le clavier ferme par Suppr. */
function CloseTab({ label, onClose, visibility }: { label: string; onClose: () => void; visibility?: string }) {
  const m = useMessages();
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={m.closeView(label)}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className={cx(buttonReset, "ml-0.5 size-5 shrink-0 place-items-center rounded-sm text-fg-2 hover:bg-field hover:text-fg", visibility)}
    >
      <X size={12} />
    </button>
  );
}

/** Une seule vue, qui se ferme, a un menu ou est modifiée (D-780) : son nom et ses boutons, sans onglet. */
function SoleView({ item, onClose }: { item: TabItem; onClose: (() => void) | undefined }) {
  const m = useMessages();
  return (
    <div data-sole-view="" className="flex h-[round(calc(28px*var(--text-scale,1)),1px)] min-w-0 items-center px-[9px] text-md font-semibold text-fg">
      <OverflowTooltip text={item.label} />
      {item.meta !== undefined && item.meta !== "" && <span className="ml-1.5 shrink-0 text-sm font-normal text-fg-3 tabular-nums">{item.meta}</span>}
      {item.isDirty && (
        <span data-dirty="" className="ml-2 size-1.5 shrink-0 rounded-full bg-fg-2">
          <span className="sr-only">({m.modified})</span>
        </span>
      )}
      <TabMenu tab={item} isFocusable />
      {onClose && (
        <Button aria-label={m.closeView(item.label)} onPress={onClose} className={cx(buttonReset, "ml-0.5 inline-grid size-5 shrink-0 place-items-center rounded-sm text-fg-2 data-hovered:bg-hover data-hovered:text-fg", focusRing)}>
          <X size={12} />
        </Button>
      )}
    </div>
  );
}

function TabRow({ items, selectedId, onSelectionChange, onClose: close, pageTitle, id, inContent }: Omit<TabsProps, "onClose" | "placement"> & { onClose: (id: string) => void; inContent: boolean }) {
  const m = useMessages();
  const listRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);

  // Débordement : la rangée défile et le chevron apparaît (D-027).
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const update = () => setOverflow(el.scrollWidth > el.clientWidth + 1);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  // Publie l'onglet actif pour TabPanel : son id et le contenu qu'il contrôle.
  // React Aria rend les onglets après un premier passage : on suit le DOM de la liste.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!id || !el) return;
    const sync = () => {
      const tab = el.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      const panel = tab?.getAttribute("aria-controls");
      publish(id, tab?.id && panel ? { tab: tab.id, panel } : undefined);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-selected", "aria-controls", "id"] });
    return () => {
      mo.disconnect();
      publish(id, undefined);
    };
  }, [id]);

  useSlidingTab(listRef, selectedId);

  // L'onglet actif reste toujours visible (D-027).
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selectedId]);

  const tabIdFromEvent = (e: { target: EventTarget }) =>
    (e.target as HTMLElement).closest('[role="tab"]')?.querySelector<HTMLElement>("[data-tab-id]")?.dataset.tabId;
  const onKeyDown = (e: KeyboardEvent) => {
    // Maj+F10, touche Menu : le menu de l'onglet (D-512).
    if (isContextMenuKey(e)) {
      const trigger = (e.target as HTMLElement).closest('[role="tab"]')?.querySelector<HTMLElement>("[data-tab-menu]");
      if (trigger) {
        e.preventDefault();
        trigger.click();
      }
      return;
    }
    if (e.key !== "Delete" && e.key !== "Backspace") return;
    const id = tabIdFromEvent(e);
    if (id) {
      e.preventDefault();
      close(id);
    }
  };
  const onContextMenu = (e: MouseEvent) => {
    const trigger = (e.target as HTMLElement).closest('[role="tab"]')?.querySelector<HTMLElement>("[data-tab-menu]");
    if (!trigger) return;
    e.preventDefault();
    trigger.click();
  };
  const onAuxClick = (e: MouseEvent) => {
    if (e.button !== 1) return;
    const id = tabIdFromEvent(e);
    if (id) {
      e.preventDefault();
      close(id);
    }
  };
  // Clic du milieu sur un onglet : sans ce preventDefault, une rangée qui déborde lance le défilement automatique du
  // navigateur (Windows, Linux) au lieu de fermer l'onglet (D-612).
  const onMouseDown = (e: MouseEvent) => {
    if (e.button === 1 && tabIdFromEvent(e)) e.preventDefault();
  };

  const current = items.find((t) => t.id === selectedId);
  const viewList = (trigger: ReactElement, placement: "bottom end" | "bottom start") => (
    <ViewList trigger={trigger} placement={placement} items={items} selectedId={selectedId} onSelect={onSelectionChange} onClose={close} />
  );

  return (
    <div className="flex min-w-0 items-center gap-1">
      {/* Bureau et tablette : rangée d'onglets ; dans le contenu, toujours (D-512). */}
      <RACTabs
        selectedKey={selectedId}
        onSelectionChange={(k) => onSelectionChange(String(k))}
        keyboardActivation="automatic"
        className={cx("flex min-w-0", !inContent && "max-tablet:hidden")}
      >
        {/* Suppr ou Retour arrière, et clic du milieu, ferment une vue fermable (Tabs.spec.md). */}
        <div className="flex min-w-0" onKeyDownCapture={onKeyDown} onMouseDown={onMouseDown} onAuxClick={onAuxClick} onContextMenu={onContextMenu}>
        <TabList
          ref={listRef}
          aria-label={inContent ? pageTitle : m.viewsOf(pageTitle)}
          items={items}
          dependencies={[items]}
          className="isolate flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]"
        >
          {(t) => (
            <Tab id={t.id} className={cx(tabClass, t.closable || t.isDirty || t.menu ? "pr-1" : "pr-[9px]")}>
              <span aria-hidden="true" data-tab-mark="" className={INDICATOR} />
              <span data-tab-id={t.id} className="contents">
                <OverflowTooltip text={t.label} />
                {t.meta !== undefined && t.meta !== "" && <span className="ml-1.5 shrink-0 text-sm font-normal text-fg-3 tabular-nums">{t.meta}</span>}
                {t.isDirty && <span className="sr-only"> ({m.modified})</span>}
              </span>
              <TabMenu tab={t} />
              {/* Vue modifiée : point de 6 px à la place du × ; au survol et au focus, le × revient (D-349). */}
              {t.isDirty && (
                <span
                  aria-hidden
                  data-dirty=""
                  className={cx("ml-0.5 inline-grid size-5 shrink-0 place-items-center", t.closable && "group-data-hovered:hidden group-data-focus-visible:hidden")}
                >
                  <span className="size-1.5 rounded-full bg-fg-2" />
                </span>
              )}
              {t.closable && (
                <CloseTab
                  label={t.label}
                  onClose={() => close(t.id)}
                  // × au survol, au focus et sur l'onglet actif ; place réservée (D-041).
                  // Vue modifiée : le point tient la place ; le × revient au survol et au focus (D-349).
                  visibility={
                    t.isDirty
                      ? "hidden group-data-hovered:inline-grid group-data-focus-visible:inline-grid"
                      : "invisible inline-grid group-data-hovered:visible group-data-focus-visible:visible group-data-selected:visible"
                  }
                />
              )}
            </Tab>
          )}
        </TabList>
        </div>
      </RACTabs>
      {overflow && (
        <span className="max-tablet:hidden">{viewList(<IconButton icon={<ChevronDown />} label={m.allViews} />, "bottom end")}</span>
      )}
      {/* Mobile : le titre de la vue ouvre la liste des vues (D-021, D-027) */}
      <span className={cx("hidden min-w-0", !inContent && "max-tablet:inline-flex")}>
        {viewList(
          <Button aria-label={m.currentView(current?.label ?? "")} className={cx(buttonReset, "flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 font-medium text-fg", focusRing)}>
            <span className="truncate">{current?.label}</span>
            <ChevronDown size={12} className="shrink-0 text-fg-3" />
          </Button>,
          "bottom start",
        )}
      </span>
    </div>
  );
}

function TabsView({ items, selectedId, onSelectionChange, onClose, pageTitle, id, placement = "bar" }: TabsProps) {
  const inContent = placement === "content";
  const { isMac } = useSocle();

  // Mod+1 à 9 : vue de même rang (D-021). Pas pour des onglets dans le contenu (D-512).
  useEffect(() => {
    if (inContent) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!(isMac ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey || !/^[1-9]$/.test(e.key)) return;
      const item = items[Number(e.key) - 1];
      if (item) {
        e.preventDefault();
        onSelectionChange(item.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, isMac, onSelectionChange, inContent]);

  // React Aria garde en cache le rendu des onglets : le × lit toujours l'état le plus récent.
  const latest = useRef({ items, selectedId, onSelectionChange, onClose });
  latest.current = { items, selectedId, onSelectionChange, onClose };
  // Fermeture de la vue active : l'app décide d'abord (`onClose`) ; la voisine (à gauche, sinon
  // à droite) ne s'active qu'une fois l'onglet retiré de `items`, même après une confirmation.
  const closing = useRef<{ id: string; neighbours: string[] } | null>(null);
  const close = (id: string) => {
    const { items, selectedId, onClose } = latest.current;
    const i = items.findIndex((t) => t.id === id);
    const item = items[i];
    if (!item?.closable || !onClose) return;
    if (id === selectedId) closing.current = { id, neighbours: [...items.slice(0, i).reverse(), ...items.slice(i + 1)].map((t) => t.id) };
    if (onClose(id) === false && closing.current?.id === id) closing.current = null;
  };
  useEffect(() => {
    const pending = closing.current;
    if (!pending) return;
    // L'app a déjà choisi une autre vue : rien à faire.
    if (selectedId !== pending.id) {
      closing.current = null;
      return;
    }
    // Onglet encore là : fermeture en attente (confirmation) ou refusée.
    if (items.some((t) => t.id === pending.id)) return;
    closing.current = null;
    const next = pending.neighbours.find((n) => items.some((t) => t.id === n));
    if (next) onSelectionChange(next);
  }, [items, selectedId, onSelectionChange]);

  // Une barre d'onglets n'existe qu'à partir de deux vues (D-780). Ce que porte une vue seule reste atteignable.
  const sole = items.length === 1 ? items[0]! : undefined;
  if (!items.length || (sole && !sole.closable && !sole.menu && !sole.isDirty)) return null;
  if (sole) return <SoleView item={sole} onClose={sole.closable && onClose ? () => close(sole.id) : undefined} />;
  return <TabRow items={items} selectedId={selectedId} onSelectionChange={onSelectionChange} onClose={close} pageTitle={pageTitle} inContent={inContent} {...(id !== undefined ? { id } : {})} />;
}

/** Liste de toutes les vues, avec le × des vues fermables (D-027). */
function ViewList({ trigger, placement, items, selectedId, onSelect, onClose }: {
  trigger: ReactElement;
  placement: "bottom end" | "bottom start";
  items: TabItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
}) {
  const [listOpen, setListOpen] = useState(false);
  // La liste se monte à la première ouverture, puis reste montée pour son fondu de sortie (D-693).
  const [seen, setSeen] = useState(false);
  if (listOpen && !seen) setSeen(true);
  const m = useMessages();
  const close = onClose;
  const onSelectionChange = onSelect;
  return (
    <DialogTrigger isOpen={listOpen} onOpenChange={setListOpen}>
      {trigger}
      {seen && (
      <PopoverTopLayer>
        <Popover placement={placement} offset={4} containerPadding={8} className={popoverClass}>
          <AriaDialog aria-label={m.allViews} className="outline-none">
            <div
              onKeyDownCapture={(e: KeyboardEvent) => {
                if (e.key !== "Delete" && e.key !== "Backspace") return;
                const id = (e.target as HTMLElement).closest('[role="row"]')?.querySelector<HTMLElement>("[data-view-id]")?.dataset.viewId;
                if (id) {
                  e.preventDefault();
                  close(id);
                }
              }}
            >
            <GridList
              aria-label={m.allViews}
              items={items}
              selectionMode="single"
              selectionBehavior="replace"
              disallowEmptySelection
              selectedKeys={[selectedId]}
              onSelectionChange={(keys) => {
                const id = keys === "all" ? undefined : [...keys][0];
                if (id !== undefined) onSelectionChange(String(id));
                setListOpen(false);
              }}
              className="outline-none"
            >
              {(t) => (
                <GridListItem id={t.id} textValue={t.label} className={cx(itemClass, "group pr-1 data-hovered:bg-hover data-focus-visible:bg-hover")}>
                  {({ isSelected }) => (
                    <>
                      <span data-view-id={t.id} className="min-w-0 flex-1 truncate">
                        {t.label}
                        {t.isDirty && <span className="sr-only"> ({m.modified})</span>}
                      </span>
                      {t.isDirty && <span aria-hidden data-dirty="" className="size-1.5 shrink-0 rounded-full bg-fg-2" />}
                      <span className="inline-grid w-4 shrink-0 place-items-center">{isSelected && <Check />}</span>
                      {t.closable && (
                        <Button
                          aria-label={m.closeView(t.label)}
                          onPress={() => close(t.id)}
                          className={cx(buttonReset, "inline-grid size-5 shrink-0 place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg", focusRing)}
                        >
                          <X size={12} />
                        </Button>
                      )}
                    </>
                  )}
                </GridListItem>
              )}
            </GridList>
            </div>
          </AriaDialog>
        </Popover>
      </PopoverTopLayer>
      )}
    </DialogTrigger>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
/** Zone de contenu de la vue active, quand l'app n'a pas d'élément à elle où poser `useTabPanelProps`. */
export const TabPanel: MemoExoticComponent<(props: TabPanelProps) => ReactNode> = memo(TabPanelView);
TabPanel.displayName = "TabPanel";
export const Tabs: MemoExoticComponent<(props: TabsProps) => ReactNode> = memo(TabsView);
Tabs.displayName = "Tabs";
