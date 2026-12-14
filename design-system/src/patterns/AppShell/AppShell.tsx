/*
 * Cadre commun de toutes les apps. Spec : AppShell.spec.md.
 * Décisions : D-003, D-016 à D-021, D-025 à D-027, D-220 à D-222, D-240 à D-242, D-370, D-422, D-498 (D-250 à D-252 retirées par D-253).
 */
import { Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { Dialog as AriaDialog } from "react-aria-components/Dialog";
import { Modal, ModalOverlay } from "react-aria-components/Modal";
import { useMessages, useSocle, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, nativeFocusRing } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { ChevronLeft, ChevronRight, ListDetail, Maximize, Minimize, MoreHorizontal, PanelLeft, X } from "../../icons";
import { IconButton } from "../../components/IconButton/IconButton";
import { Tabs, useTabPanelProps, type TabItem } from "../../components/Tabs/Tabs";
import { HiddenNavIds, Sidebar, type SidebarItemProps, type SidebarProps } from "../Sidebar/Sidebar";
import { PageBar, PageBarContext, usePageBarHost } from "./PageBar";
import { WindowButtons } from "./WindowButtons";
import { ContentBand, ContentBody } from "./ContentArea";

export interface TabbarEntry {
  id: string;
  label: string;
  icon: ReactNode;
  /** Teinte de l'icône (D-466). Celle de l'élément de la sidebar par défaut. */
  hue?: Hue;
}

export interface AppShellProps {
  /** Nom de la page, dans la barre supérieure. Une page qui rend `AppShell.PageBar` le remplace (D-498). */
  pageTitle?: string;
  /** Icône de la page, avant son nom (D-466). Sans elle, le nom seul. */
  pageIcon?: ReactNode;
  /** Teinte de `pageIcon` ; la même que l'entrée de la sidebar. Visible avec `SocleProvider color="tinted"`. */
  pageHue?: Hue;
  /** Vues de la page en onglets (D-021). */
  views?: TabItem[];
  activeView?: string;
  onViewChange?: (id: string) => void;
  onViewClose?: (id: string) => void;
  /** Actions de la page : `ActionBar zone="topbar"` et boutons-icônes `IconButton` (cloche…) (D-222). */
  actions?: ReactNode;
  /**
   * Recherche de la liste affichée (`SearchInput`), au centre de la barre, entre les onglets et les actions (D-531).
   * Pour une page dont le contenu est une seule liste ou un seul tableau ; une page à plusieurs zones garde la
   * recherche dans la barre d'outils de `Page`.
   */
  search?: ReactNode;
  /**
   * Bandeau de la page sous la barre du haut (D-533) : filtres et actions propres au contenu affiché (vue d'un onglet,
   * partie d'un document), dans un bandeau gris arrondi, le même sur toutes les pages. La barre du haut garde la
   * navigation, la recherche et les actions de l'app.
   */
  contentBar?: ReactNode;
  /**
   * Actions du bandeau de la page, calées à droite (D-553) : ajouter, tout replier ou déplier, exporter. `contentBar`
   * garde à gauche la recherche, les filtres et les sélecteurs (portée, environnement, période). La même règle que la
   * barre d'outils de `Page` (D-217). Seul, il suffit à afficher le bandeau.
   */
  contentBarActions?: ReactNode;
  /**
   * Contenu de la page (D-599, D-608). Tout est accolé : le contenu part du menu de gauche et touche les bords, sans
   * cadre ni vide (un tableau, un schéma). `none` : la page pose ses propres blocs (cartes, colonnes d'un tableau
   * Kanban) ; une marge `--pad` les entoure. Une page peut le publier par `AppShell.PageBar`.
   */
  contentFrame?: "frame" | "none";
  /** La sidebar de l'app (`Sidebar`). */
  sidebar: ReactElement<SidebarProps>;
  /** Contenu du panneau de détail ; sans lui, ni colonne ni bouton (D-018). */
  detail?: ReactNode;
  /** Largeur de départ du panneau : `default` (sections, `--detail-w`) ou `form` (formulaire, `--detail-w-form`) (D-240). */
  detailWidth?: "default" | "form";
  /** Bouton Agrandir dans la barre du haut, sur bureau : panneau large (D-241). */
  detailExpandable?: boolean;
  /**
   * Ouverture du panneau de détail pilotée par l'app (D-398) : `true` l'ouvre (colonne sur bureau, overlay sur tablette
   * et mobile), `false` le ferme. Absent, AppShell garde son état mémorisé (D-018). Exemple : une page qui ouvre le
   * panneau quand on choisit un élément.
   */
  isDetailOpen?: boolean;
  /** Appelée quand l'utilisateur ouvre ou ferme le panneau (bouton, Mod+., Échap), avec le nouvel état. */
  onDetailOpenChange?: (isOpen: boolean) => void;
  /** Entrées de la barre d'onglets mobile (4 au plus). Défaut : éléments `tabbar` de la sidebar, sinon les 4 premiers (D-003, D-019). */
  tabbar?: TabbarEntry[];
  /** Affiche précédent/suivant. */
  history?: boolean;
  /** Le gabarit de la page. */
  children: ReactNode;
}

const DETAIL_MIN = 240;
/** Largeur de la sidebar tirée à la souris (D-624) : bornes en px. */
const SIDE_MIN = 200;
const SIDE_MAX = 480;
/** Largeur que la zone principale garde à côté du panneau de détail (D-241, D-402). */
const MAIN_MIN = 360;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Éléments atteignables à la tabulation dans `root`, dans l'ordre du document (éléments visibles seulement). */
function tabbables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
}
const OVERLAY_CLOSE_DELAY = 250;

/** Visible à l'écran (pas `display: none`, pas hors du DOM). */
const isShown = (el: HTMLElement) => el.isConnected && el.getClientRects().length > 0;

/**
 * Donne le focus à une zone (F6, lien d'évitement) : dernier élément focalisé de la zone, sinon
 * le premier atteignable, sinon la zone elle-même, rendue focalisable le temps du focus.
 */
function focusZone(zone: HTMLElement, last: HTMLElement | undefined, preferZone = false) {
  if (!preferZone) {
    const target = last && zone.contains(last) && isShown(last) ? last : tabbables(zone)[0];
    if (target) {
      target.focus();
      return;
    }
  }
  if (!zone.hasAttribute("tabindex")) {
    zone.setAttribute("tabindex", "-1");
    zone.addEventListener("blur", () => zone.removeAttribute("tabindex"), { once: true });
  }
  zone.focus();
}

function navItems(sidebar: ReactElement<SidebarProps>): SidebarItemProps[] {
  const out: SidebarItemProps[] = [];
  // Navigation, puis entrées fixes du bas (D-230) : elles peuvent aussi aller dans la barre d'onglets.
  Children.forEach([sidebar.props.children, sidebar.props.footer], (child) => {
    if (isValidElement<SidebarItemProps>(child) && child.type === Sidebar.Item) out.push(child.props);
  });
  return out;
}

function useMedia(query: string): boolean {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}

export function AppShell(props: AppShellProps) {
  // Barre publiée par la page (D-498) : ses valeurs priment sur celles données à AppShell.
  // Emplacement des boutons d'affichage d'un Workspace (D-598), donné à la page par le même hôte que la barre.
  const [zonesSlot, setZonesSlot] = useState<HTMLElement | null>(null);
  const bar = usePageBarHost(zonesSlot);
  const pb = bar.state;

  const { actions, search, contentBar, contentBarActions, sidebar, tabbar, history = true, children } = props;
  const banded = Boolean(contentBar || contentBarActions);
  const unframedPage = ((pb?.contentFrame ?? props.contentFrame) ?? "frame") === "none";
  const pageTitle = pb ? pb.title : (props.pageTitle ?? "");
  const pageIcon = pb ? (pb.hasIcon ? <span ref={bar.slotRefs.icon} className="contents" /> : undefined) : props.pageIcon;
  const pageHue = pb ? pb.hue : props.pageHue;
  const views = pb ? pb.views : props.views;
  const activeView = pb ? pb.activeView : props.activeView;
  const onViewChange = pb ? (pb.views ? (id: string) => bar.host.callbacks.current.onViewChange?.(id) : undefined) : props.onViewChange;
  const onViewClose = pb ? (pb.closableViews ? (id: string) => bar.host.callbacks.current.onViewClose?.(id) : undefined) : props.onViewClose;
  const detail = pb ? (pb.hasDetail ? <div ref={bar.slotRefs.detail} className="contents" /> : undefined) : props.detail;
  const detailKind = (pb ? pb.detailWidth : props.detailWidth) ?? "default";
  const detailExpandable = (pb ? pb.detailExpandable : props.detailExpandable) ?? false;
  const isDetailOpen = pb ? pb.isDetailOpen : props.isDetailOpen;
  const onDetailOpenChange = pb ? (open: boolean) => bar.host.callbacks.current.onDetailOpenChange?.(open) : props.onDetailOpenChange;

  const { isMac, platform, isFullscreen, windowControls } = useSocle();
  const m = useMessages();
  const isMobile = useMedia("(max-width: 640px)");
  const isTablet = useMedia("(min-width: 641px) and (max-width: 1024px)");
  // Les vues (Tabs) et le contenu (main) sont reliés : rôle `tabpanel` sur main (Tabs.spec.md).
  const viewsId = useId();
  const hasViews = Boolean(views && views.length > 0 && activeView && onViewChange);
  const panelProps = useTabPanelProps(hasViews ? viewsId : undefined);
  // Zones (D-350) : F6 et Maj+F6 passent de la barre à la sidebar, au contenu, au détail.
  const rootRef = useRef<HTMLDivElement>(null);
  const mainId = useId();
  // `main` garde l'id que lui donne le lien des vues (tabpanel), sinon le sien.
  const mainDomId = typeof panelProps.id === "string" ? panelProps.id : mainId;
  const lastInZone = useRef(new WeakMap<HTMLElement, HTMLElement>());
  const zones = () => [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-socle-zone]") ?? [])].filter(isShown);
  const rememberFocus = (e: { target: EventTarget }) => {
    if (!(e.target instanceof HTMLElement)) return;
    const zone = e.target.closest<HTMLElement>("[data-socle-zone]");
    if (zone && zone !== e.target) lastInZone.current.set(zone, e.target);
  };
  const cycleZone = (dir: 1 | -1) => {
    const list = zones();
    if (list.length === 0) return;
    const active = document.activeElement;
    // Zone la plus intérieure qui contient le focus : les zones d'un Workspace sont dans `main` (D-598).
    const i = list.reduce((found, z, k) => (z.contains(active) ? k : found), -1);
    const next = list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length]!;
    focusZone(next, lastInZone.current.get(next));
  };

  // Sidebar dépliée par défaut, état mémorisé (D-016).
  const [collapsed, setCollapsed] = useStoredState("shell:sidebar-collapsed", false);
  const [overlay, setOverlay] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Panneau de détail : colonne mémorisée sur bureau (D-018), largeur réglable (D-025).
  const [detailOpen, setDetailOpen] = useStoredState("shell:detail-open", true);
  const [detailFloat, setDetailFloat] = useState(false);
  // Largeur réglée, mémorisée à part pour chaque largeur de départ (D-240) ; panneau large (D-241).
  const [detailWidth, setDetailWidth] = useStoredState<number | null>(detailKind === "form" ? "shell:detail-width:form" : "shell:detail-width", null);
  const [wideStored, setWide] = useStoredState("shell:detail-wide", false);
  const [sheet, setSheet] = useState(false);
  const floating = isMobile || isTablet;
  // Ouverture pilotée par l'app (D-398) : elle prime sur l'état mémorisé de la colonne.
  const columnOpen = isDetailOpen ?? detailOpen;
  useEffect(() => {
    // Sur tablette et mobile, une ouverture demandée par l'app ouvre l'overlay ; une fermeture le ferme.
    if (isDetailOpen !== undefined && floating) setDetailFloat(isDetailOpen);
  }, [isDetailOpen, floating]);
  const showDetail = Boolean(detail) && (floating ? detailFloat : columnOpen);
  const wide = detailExpandable && !floating && wideStored;

  const toggleSidebar = () => {
    setOverlay(false);
    setCollapsed(!collapsed);
  };
  const toggleDetail = () => {
    const next = floating ? !detailFloat : !columnOpen;
    if (floating) setDetailFloat(next);
    else setDetailOpen(next);
    onDetailOpenChange?.(next);
  };

  // Raccourcis (D-006) : Mod+B sidebar, Mod+. détail ; Échap ferme ce qui flotte.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = isMac ? e.metaKey : e.ctrlKey;
      // F6 / Maj+F6 : zone suivante ou précédente, sauf depuis une fenêtre hors du cadre (D-350).
      if (e.key === "F6" && !mod && !e.altKey) {
        const active = document.activeElement;
        if (active && active !== document.body && !rootRef.current?.contains(active)) return;
        e.preventDefault();
        cycleZone(e.shiftKey ? -1 : 1);
        return;
      }
      if (mod && e.key.toLowerCase() === "b" && !isMobile) {
        e.preventDefault();
        toggleSidebar();
      } else if (mod && e.key === "." && detail) {
        e.preventDefault();
        toggleDetail();
      } else if (e.key === "Escape") {
        if (overlay) setOverlay(false);
        else if (floating && detailFloat) {
          setDetailFloat(false);
          onDetailOpenChange?.(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Overlay de la sidebar repliée : au survol du bouton, fermeture 250 ms après la sortie (D-017).
  // Tant que le focus clavier est dedans (menu « … » compris), il reste ouvert ;
  // il se ferme quand le focus en sort et que la souris est dehors.
  const overlayHover = useRef(false);
  const overlayFocus = useRef(false);
  const keyboardFocusInside = () => overlayFocus.current && Boolean(document.activeElement?.matches(":focus-visible"));
  const enterOverlay = () => {
    overlayHover.current = true;
    clearTimeout(closeTimer.current);
    if (collapsed && !isMobile) setOverlay(true);
  };
  const leaveOverlay = () => {
    overlayHover.current = false;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      if (!keyboardFocusInside()) setOverlay(false);
    }, OVERLAY_CLOSE_DELAY);
  };
  // Focus et blur React remontent aussi des portails : un menu ouvert depuis l'overlay compte comme dedans.
  const focusOverlay = () => {
    overlayFocus.current = true;
  };
  const blurOverlay = () => {
    overlayFocus.current = false;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      if (!overlayHover.current && !keyboardFocusInside()) setOverlay(false);
    }, 0);
  };
  useEffect(() => {
    if (!overlay) overlayFocus.current = false;
  }, [overlay]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // Barre d'onglets mobile : 4 entrées au plus, puis « Plus » (D-003, D-019).
  const nav = navItems(sidebar);
  const entries: TabbarEntry[] = (
    tabbar ?? (nav.some((n) => n.tabbar) ? nav.filter((n) => n.tabbar) : nav).map((n) => ({ id: n.id, label: n.label, icon: n.icon, ...(n.hue ? { hue: n.hue } : {}) }))
  ).slice(0, 4);
  const hidden = new Set(entries.map((e) => e.id));

  const sidebarVisible = !isMobile && !collapsed;
  const winControls = platform === "windows";
  // Plein écran macOS : les boutons de fenêtre sont cachés, pas de place réservée ; la fenêtre
  // ne se déplace pas, la barre n'est plus une zone de déplacement (D-020).
  const macFullscreen = platform === "macos" && isFullscreen;
  const macControls = platform === "macos" && !isFullscreen;
  // `deep` (Tauri 2.11 et 2.12) : tout clic dans la barre déplace la fenêtre, et le double-clic l'agrandit, sauf sur un
  // élément cliquable (bouton, lien, onglet, champ…), qui bloque. Sans valeur, seul un clic direct sur l'élément
  // marqué comptait : les blocs enfants (titre, actions, onglets) remplissaient la barre et rien ne réagissait (D-458).
  const dragRegion = platform === "web" || macFullscreen ? {} : { "data-tauri-drag-region": "deep" };
  const width = detailWidth ?? undefined;
  // Largeur de la sidebar choisie par l'utilisateur (D-624), mémorisée ; `null` : celle du thème (`--side-w`). Elle
  // s'applique partout où la sidebar compte : colonne, haut de la barre au-dessus d'elle, overlay replié.
  const [sideWidth, setSideWidth] = useStoredState<number | null>("shell:sidebar-width", null);

  return (
    <PageBarContext.Provider value={bar.host}>
    <div
      ref={rootRef}
      onFocus={rememberFocus}
      style={sideWidth ? ({ "--side-w": `${sideWidth}px` } as CSSProperties) : undefined}
      className="relative box-border grid h-dvh max-h-full grid-rows-[var(--bar-h)_minmax(0,1fr)] overflow-hidden bg-surface font-sans text-md text-fg max-tablet:grid-rows-[var(--bar-h)_minmax(0,1fr)_auto]"
    >
      {/* Web : lien d'évitement, premier élément atteignable, visible au focus (WCAG 2.4.1, D-350).
          Hors de la grille (position absolue) pour ne pas décaler les rangées. */}
      {platform === "web" && (
        <a
          href={`#${mainDomId}`}
          onClick={(e) => {
            e.preventDefault();
            const main = document.getElementById(mainDomId);
            if (main) focusZone(main, undefined, true);
          }}
          className={cx(
            "sr-only rounded-md bg-surface font-medium text-fg shadow-lg",
            "focus:not-sr-only focus:absolute focus:top-1.5 focus:left-1.5 focus:z-[60] focus:px-3 focus:py-1.5",
            nativeFocusRing,
          )}
        >
          {m.skipToContent}
        </a>
      )}
      {/* ---------- Barre supérieure ---------- */}
      <header data-socle-zone="bar" className="relative flex min-w-0 border-b border-line" {...dragRegion}>
        <div
          className={cx(
            "flex shrink-0 items-center gap-0.5 px-2",
            sidebarVisible && "socle-side box-border w-(--side-w) border-r border-line bg-surface-side",
            macControls && "pl-[78px]",
          )}
        >
          {!isMobile && (
            <span onPointerEnter={enterOverlay} onPointerLeave={leaveOverlay}>
              <IconButton icon={<PanelLeft />} label={collapsed ? m.expandSidebar : m.collapseSidebar} shortcut="Mod+B" onPress={toggleSidebar} />
            </span>
          )}
          {history && !isMobile && (
            <>
              {sidebarVisible && <span className="flex-1" />}
              <IconButton icon={<ChevronLeft />} label={m.back} onPress={() => window.history.back()} />
              <IconButton icon={<ChevronRight />} label={m.forward} onPress={() => window.history.forward()} />
            </>
          )}
        </div>
        {/* Windows : 138 px pour les boutons de fenêtre, plus l'écart de 8 px de la barre (`pr-2`) avant eux (D-459). */}
        <div className={cx("flex min-w-0 flex-1 items-center gap-2 pl-4 max-tablet:pl-2", winControls ? "pr-[146px]" : "pr-2")}>
          {pageIcon && (
            <span aria-hidden {...hueStyle(pageHue)} className={cx("inline-grid size-4 shrink-0 place-items-center [&>svg]:size-4", pageHue && "socle-hue")}>
              {pageIcon}
            </span>
          )}
          <h1 className="m-0 max-w-[40%] shrink-0 truncate text-md font-heading">{pageTitle}</h1>
          {views && views.length > 0 && activeView && onViewChange && (
            <>
              <span aria-hidden className="h-4 w-px shrink-0 bg-line max-tablet:hidden" />
              <Tabs id={viewsId} pageTitle={pageTitle} items={views} selectedId={activeView} onSelectionChange={onViewChange} {...(onViewClose ? { onClose: onViewClose } : {})} />
            </>
          )}
          {/* Recherche de la liste (D-531) : au centre de la fenêtre, menu replié ou non, tant que la place libre le
              permet ; sinon au plus près du centre. Quand la place manque, elle rétrécit (320 px au plus, 160 px au moins). */}
          {search && <BarSearch>{search}</BarSearch>}
          {/* Actions de la page (D-222) : le slot prend la place libre, sans dépendre de son contenu ;
              ActionBar y replie ses actions quand la place manque (D-221), avant les onglets de vues.
              Sa largeur minimale (--socle-fit-min) est posée par ActionBar : ce qui reste tout replié. */}
          <div data-socle-fit="" className="flex min-w-[var(--socle-fit-min,min-content)] flex-1 basis-0 items-center justify-end gap-3">
            <span ref={bar.slotRefs.actions} className="contents" />
            {actions}
            {/* Boutons d'affichage des zones d'un Workspace (D-598) : tout à droite, après les actions de l'app. */}
            <span ref={setZonesSlot} className="contents" />
            {detail && detailExpandable && !floating && showDetail && (
              <IconButton icon={wide ? <Minimize /> : <Maximize />} label={m.expandDetail} isSelected={wide} onChange={setWide} />
            )}
            {detail && <IconButton icon={<ListDetail />} label={m.detailPanel} shortcut="Mod+." isSelected={showDetail} onChange={toggleDetail} />}
          </div>
        </div>
        {winControls && windowControls && <WindowButtons controls={windowControls} />}
      </header>

      {/* ---------- Corps ---------- */}
      <div className="relative flex min-h-0 min-w-0">
        {/* Pas de repère `complementary` autour de la sidebar : son repère est la `navigation`
            nommée qu'elle contient (AppShell.spec.md, Accessibilité). */}
        {sidebarVisible && (
          <div data-socle-zone="side" className="socle-side relative box-border w-(--side-w) shrink-0 border-r border-line">
            {sidebar}
            <SideResizer width={sideWidth} onWidth={setSideWidth} />
          </div>
        )}
        {overlay && collapsed && !isMobile && (
          <div
            data-socle-zone="side"
            onPointerEnter={enterOverlay}
            onPointerLeave={leaveOverlay}
            onFocus={focusOverlay}
            onBlur={blurOverlay}
            className="socle-side absolute top-0 bottom-0 left-0 z-40 box-border w-(--side-w) border-r border-line shadow-lg"
          >
            {sidebar}
          </div>
        )}
        {/* Panneau en colonne : le contenu garde au moins 360 px (D-241, D-402). */}
        <main {...panelProps} id={mainDomId} data-socle-zone="main" className={cx("flex min-w-0 flex-1 flex-col overflow-hidden outline-none", Boolean(detail) && showDetail && !floating && "min-w-[360px]")}>
          {/* Bandeau de la page (D-533) : même aspect que la barre d'outils `band` de Page (D-532). La zone qui défile
              existe toujours, bandeau ou non : le contenu de la page n'est jamais remonté quand le bandeau apparaît. */}
          {banded ? <ContentBand bar={contentBar} actions={contentBarActions} /> : null}
          <ContentBody banded={banded} unframed={unframedPage}>
            {children}
          </ContentBody>
        </main>
        {detail && showDetail && (
          <DetailColumn
            floating={floating}
            fullscreen={isMobile}
            width={width}
            form={detailKind === "form"}
            wide={wide}
            onWidth={setDetailWidth}
            onClose={() => {
              setDetailFloat(false);
              onDetailOpenChange?.(false);
            }}
          >
            {detail}
          </DetailColumn>
        )}
      </div>

      {/* ---------- Barre d'onglets mobile (D-003) ---------- */}
      {isMobile && (
        <nav data-socle-zone="tabbar" aria-label={m.mainNavigation} className="flex border-t border-line bg-surface-side px-1.5 py-1">
          {entries.map((e) => {
            const on = sidebar.props.selectedId === e.id;
            return (
              <Button
                key={e.id}
                onPress={() => sidebar.props.onSelectionChange(e.id)}
                aria-current={on ? "page" : false}
                className={cx(buttonReset, "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-xs", on ? "text-fg" : "text-fg-2", focusRing)}
              >
                <span {...hueStyle(e.hue)} className={cx("inline-grid size-5 place-items-center [&>svg]:size-5", e.hue && "socle-hue")}>{e.icon}</span>
                {e.label}
              </Button>
            );
          })}
          <Button onPress={() => setSheet(true)} className={cx(buttonReset, "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-xs text-fg-2", focusRing)}>
            <MoreHorizontal size={20} />
            {m.more}
          </Button>
        </nav>
      )}
      {/* Feuille « Plus » : le reste de la navigation, sans doublons (D-019). */}
      <ModalOverlay isOpen={sheet} onOpenChange={setSheet} isDismissable className="fixed inset-0 z-50 bg-scrim">
        <Modal className="socle-side absolute inset-x-0 top-[16%] bottom-0 overflow-hidden rounded-t-[16px] border border-b-0 border-line bg-surface-side shadow-lg">
          <AriaDialog aria-label={m.more} className="flex h-full flex-col outline-none">
            <span aria-hidden className="mx-auto mt-2 block h-1 w-9 shrink-0 rounded-full bg-fg-3 opacity-50" />
            <div className="min-h-0 flex-1">
              <HiddenNavIds.Provider value={hidden}>{sidebar}</HiddenNavIds.Provider>
            </div>
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </div>
    </PageBarContext.Provider>
  );
}

/** La page remplit la barre du haut (D-498). */
AppShell.PageBar = PageBar;

/** Panneau de détail : colonne réglable sur bureau, overlay sur tablette, plein écran sur mobile (D-018, D-025). */
/**
 * Bord droit de la sidebar, à tirer (D-624) : comme celui du panneau de détail (D-402). Glisser, flèches gauche et
 * droite par 16 px, double-clic : largeur du thème.
 */
function SideResizer({ width, onWidth }: { width: number | null; onWidth: (w: number | null) => void }) {
  const m = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const current = () => width ?? ref.current?.parentElement?.getBoundingClientRect().width ?? SIDE_MIN;
  const clamp = (w: number) => Math.round(Math.min(SIDE_MAX, Math.max(SIDE_MIN, w)));
  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    const id = e.pointerId;
    const x0 = e.clientX;
    const w0 = current();
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      if ((ev.buttons & 1) === 0) return end();
      onWidth(clamp(w0 + (ev.clientX - x0)));
    };
    const end = () => {
      handle.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("blur", end);
      if (handle.hasPointerCapture?.(id)) handle.releasePointerCapture(id);
      setDragging(false);
    };
    try {
      handle.setPointerCapture(id);
    } catch {
      // Pointeur synthétique (tests) : les écouteurs de la fenêtre suffisent.
    }
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("lostpointercapture", end);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("blur", end);
    setDragging(true);
  };
  return (
    <>
      <div
        ref={ref}
        role="separator"
        aria-orientation="vertical"
        aria-label={m.sidebarWidth}
        aria-valuemin={SIDE_MIN}
        aria-valuemax={SIDE_MAX}
        aria-valuenow={Math.round(current())}
        tabIndex={0}
        onPointerDown={startDrag}
        onDoubleClick={() => onWidth(null)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          onWidth(clamp(current() + (e.key === "ArrowRight" ? 16 : -16)));
        }}
        className={cx("absolute top-0 -right-[3px] bottom-0 z-10 w-1.5 cursor-col-resize outline-none hover:bg-line focus-visible:bg-focus", dragging && "bg-line")}
      />
      {/* Pendant le glisser, un voile couvre la fenêtre : une iframe sous le pointeur ne prend pas le mouvement. */}
      {dragging && <div data-socle-drag-veil="" aria-hidden className="fixed inset-0 z-50 cursor-col-resize" />}
    </>
  );
}

function DetailColumn({ floating, fullscreen, width, form, wide, onWidth, onClose, children }: {
  floating: boolean;
  fullscreen: boolean;
  width: number | undefined;
  form: boolean;
  wide: boolean;
  onWidth: (w: number | null) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const m = useMessages();
  const ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  // Overlay (tablette) et plein écran (mobile) : le panneau est modal pour le focus (motif dialog WAI-ARIA).
  // À l'ouverture, le focus va sur le titre du panneau ; à la fermeture (Échap, ×), il revient
  // à l'élément qui l'a ouvert. Sans animation (D-026). Sur bureau, la colonne n'est pas modale.
  useLayoutEffect(() => {
    if (!floating) return;
    const panel = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    titleRef.current?.focus();
    return () => {
      // Le focus ne revient que s'il était dans le panneau (ou perdu) : on ne le vole pas ailleurs.
      const active = document.activeElement;
      const lost = !active || active === document.body || Boolean(panel?.contains(active));
      if (lost && opener?.isConnected) opener.focus();
    };
  }, [floating]);
  // Tab et Maj+Tab restent dans le panneau tant qu'il flotte.
  const trapTab = (e: ReactKeyboardEvent) => {
    const panel = ref.current;
    if (!floating || e.key !== "Tab" || !panel || !(e.target instanceof Node) || !panel.contains(e.target)) return;
    const list = tabbables(panel);
    const first = list[0];
    const last = list[list.length - 1];
    if (!first || !last) return;
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === titleRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };
  const current = () => ref.current?.getBoundingClientRect().width ?? DETAIL_MIN;
  // Largeur libre : seule la zone principale (la colonne voisine) garde MAIN_MIN (D-402).
  const maxWidth = () => {
    const main = ref.current?.previousElementSibling;
    return Math.max(DETAIL_MIN, current() + (main ? main.getBoundingClientRect().width - MAIN_MIN : 0));
  };
  const clamp = (w: number, max = maxWidth()) => Math.round(Math.min(max, Math.max(DETAIL_MIN, w)));
  // Valeurs de la poignée lues par un ResizeObserver, jamais pendant le rendu : AppShell se rend plusieurs fois
  // par navigation, et chaque lecture de taille y forçait une mise en page de toute la fenêtre (D-570).
  const [sizes, setSizes] = useState<{ now: number; max: number } | null>(null);
  const resizable = !floating && !wide;
  useEffect(() => {
    const el = ref.current;
    if (!resizable || !el || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const now = Math.round(current());
      const max = Math.round(maxWidth());
      setSizes((prev) => (prev && prev.now === now && prev.max === max ? prev : { now, max }));
    };
    const observer = new ResizeObserver(read);
    observer.observe(el);
    if (el.previousElementSibling) observer.observe(el.previousElementSibling);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resizable]);
  const [dragging, setDragging] = useState(false);
  const endDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => endDrag.current?.(), []);
  // Le glisser capture le pointeur : un relâché hors de la fenêtre ou au-dessus d'une iframe
  // (une page d'Alfred) n'est plus perdu. Il finit aussi si le bouton n'est plus pressé,
  // si le pointeur est annulé ou si la fenêtre perd le focus (D-402).
  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    const id = e.pointerId;
    const x0 = e.clientX;
    const w0 = current();
    const max = maxWidth();
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      if ((ev.buttons & 1) === 0) return end();
      onWidth(clamp(w0 + (x0 - ev.clientX), max));
    };
    const end = () => {
      handle.removeEventListener("pointercancel", end);
      handle.removeEventListener("lostpointercapture", end);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("blur", end);
      if (handle.hasPointerCapture?.(id)) handle.releasePointerCapture(id);
      endDrag.current = null;
      setDragging(false);
    };
    try {
      handle.setPointerCapture(id);
    } catch {
      // Pointeur synthétique (tests) : les écouteurs de la fenêtre suffisent.
    }
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("lostpointercapture", end);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("blur", end);
    endDrag.current = end;
    setDragging(true);
  };
  return (
    <aside
      ref={ref}
      data-socle-zone="detail"
      aria-label={m.detail}
      onKeyDown={trapTab}
      style={!floating && !wide && width ? { width } : undefined}
      data-width={wide ? "wide" : form ? "form" : "default"}
      className={cx(
        "box-border flex min-h-0 flex-col border-l border-line bg-surface",
        // Sa largeur cède avant les 360 px de la zone principale, jusqu'à 240 px (D-402).
        !floating && !wide && cx("relative min-w-[240px] shrink", form ? "w-(--detail-w-form)" : "w-(--detail-w)"),
        // Large : 960 px au plus ; il rétrécit pour laisser 360 px au contenu (D-241).
        !floating && wide && "relative w-[960px] min-w-(--detail-w) shrink",
        floating && !fullscreen && cx("absolute top-0 right-0 bottom-0 z-40 max-w-full shadow-lg", form ? "w-(--detail-w-form)" : "w-(--detail-w)"),
        fullscreen && "absolute inset-0 z-40 border-l-0",
      )}
    >
      {!floating && !wide && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={m.detailWidth}
          aria-valuemin={DETAIL_MIN}
          aria-valuemax={sizes?.max ?? DETAIL_MIN}
          aria-valuenow={Math.round(width ?? sizes?.now ?? DETAIL_MIN)}
          tabIndex={0}
          onPointerDown={startDrag}
          onDoubleClick={() => onWidth(null)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            onWidth(clamp(current() + (e.key === "ArrowLeft" ? 16 : -16)));
          }}
          className={cx("absolute top-0 bottom-0 -left-[3px] z-10 w-1.5 cursor-col-resize outline-none hover:bg-line focus-visible:bg-focus", dragging && "bg-line")}
        />
      )}
      {/* Pendant le glisser, un voile transparent couvre la fenêtre : une iframe sous le pointeur
          ne prend ni le mouvement ni le relâché (D-402). */}
      {dragging && <div data-socle-drag-veil="" aria-hidden className="fixed inset-0 z-50 cursor-col-resize" />}
      {floating && (
        <div className="flex h-(--bar-h) shrink-0 items-center border-b border-line pr-2 pl-4 font-heading">
          <span ref={titleRef} tabIndex={-1} className="flex-1 outline-none">
            {m.detail}
          </span>
          <IconButton icon={<X />} label={m.closeDetail} onPress={onClose} />
        </div>
      )}
      {/* `relative` et gouttière stable, sauf autour d'un contenu à toute la hauteur, comme une zone du Workspace (D-630, D-641). */}
      <div className="socle-focus-scroll relative min-h-0 flex-1 overflow-auto [scrollbar-gutter:stable] [&:has(>.h-full)]:[scrollbar-gutter:auto]">{children}</div>
    </aside>
  );
}

/**
 * Recherche de la barre (D-531). La place libre entre les onglets et les actions lui est réservée. Quand cette place
 * contient le centre de la barre, la recherche y est posée en CSS pur (`left: 50%`, translation de -50 %) : centrée au
 * pixel près sur la fenêtre, elle ne bouge pas pendant le repli du menu. Sinon, elle reste au centre de la place libre.
 * La mesure ne fait que choisir entre ces deux positions ; elle ne déplace jamais la recherche pendant une animation.
 */
function BarSearch({ children }: { children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [centred, setCentred] = useState(true);
  useLayoutEffect(() => {
    const area = slot.current;
    const field = box.current;
    const bar = area?.closest("header");
    if (!area || !field || !bar) return;
    // Les actions sont calées à droite de leur zone : la place libre va jusqu'au début de leur contenu.
    const actions = area.nextElementSibling;
    const range = document.createRange();
    const place = () => {
      const a = area.getBoundingClientRect();
      const b = bar.getBoundingClientRect();
      let right = a.right;
      // `Range.getBoundingClientRect` manque dans certains environnements (jsdom) : la place libre s'arrête alors à la zone.
      if (actions && typeof range.getBoundingClientRect === "function") {
        range.selectNodeContents(actions);
        const content = range.getBoundingClientRect();
        if (content.width > 0) right = content.left - 8;
      }
      const half = field.offsetWidth / 2;
      const middle = b.left + b.width / 2;
      setCentred(a.left <= middle - half && right >= middle + half);
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(place);
    observer.observe(bar);
    observer.observe(area);
    if (actions) observer.observe(actions);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={slot} className="flex min-w-40 flex-1 basis-0 justify-center max-tablet:hidden">
      <div
        ref={box}
        className={cx(
          "flex min-w-0 max-w-full [&_[role=search]]:max-w-full",
          centred && "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
        )}
      >
        {children}
      </div>
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
AppShell.displayName = "AppShell";
Object.assign(PageBar, { displayName: "AppShell.PageBar" });
