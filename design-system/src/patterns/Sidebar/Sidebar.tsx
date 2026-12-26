/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Sidebar.spec.md (pied : D-230 à D-232 ; bande ouverte ou repliée : D-760 à D-767).
 */
import { RowActions } from "../../lib/rowActivity";
import { Children, cloneElement, createContext, isValidElement, memo, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode, type RefObject, type SyntheticEvent } from "react";
import type { Key, Selection } from "react-aria-components";
import { Button, Tree, TreeItem, TreeItemContent } from "react-aria-components/Tree";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { AlertTriangle, ChevronDown, ChevronRight, ChevronsUpDown, CircleAlert, CircleCheck, ExternalArrow, Folder, Lock, MessageCircle, MessageCircleQuestion, MoreHorizontal, Pencil, Settings } from "../../icons";
import { Spinner } from "../../components/Spinner/Spinner";
import { IconButton } from "../../components/IconButton/IconButton";
import { DropdownMenu, useRowMenu } from "../../components/DropdownMenu/DropdownMenu";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import type { AvatarProps } from "../../components/Avatar/Avatar";
import { HintTooltip, OverflowTooltip } from "../../components/Tooltip/OverflowTooltip";
import { InlineEdit } from "../../components/InlineEdit/InlineEdit";
import { SidebarHost } from "./sidebarHost";
import { markTone } from "../../lib/logoTone";
import { SidebarMark } from "./SidebarMark";
import { SearchButton, type SidebarSearch } from "./SidebarSearch";
import { useSlidingSelection } from "./slidingSelection";

/* ---------- Types ---------- */
export interface SidebarAction {
  icon: ReactNode;
  label: string;
  onPress?: () => void;
  /** Si fourni, l'action ouvre ce menu (`DropdownMenu.Item`…), par exemple pour « … ». */
  menu?: ReactNode;
  /**
   * Toujours visible, pas seulement au survol (D-625), sur la ligne d'un élément ou d'une section d'entité. Sans effet
   * sur le titre d'une section : ses actions sont toujours visibles (D-763).
   */
  pinned?: boolean;
}

export interface SidebarItemProps {
  id: string;
  /** Icône obligatoire (D-052), sauf pour une sous-page. */
  icon?: ReactNode;
  /** Teinte de l'icône, propre à la section (D-466). Visible avec `SocleProvider color="tinted"`. */
  hue?: Hue;
  label: string;
  /**
   * Carré d'identité de 20 px autour de l'icône (D-764) : l'élément est un agent, une personne ou un compte, pas une
   * page. `hue` donne sa couleur ; sans elle, le carré est à l'encre du texte. `logo` : l'icône est un logo de marque,
   * sur fond clair.
   */
  tile?: "hue" | "logo";
  /** Ce qui attend l'utilisateur, en couleur d'accent ; « 99+ » au-delà de 99 (D-044, D-766). */
  count?: number;
  /**
   * Indicateur permanent (D-055, D-764). `activity` : au travail ; `waiting` : attend l'utilisateur. Avec `tile`, ces
   * deux états sont un anneau autour du carré, et `count` reste affiché ; sans `tile`, un point à droite, à la place de
   * `count`.
   */
  indicator?: "external" | "locked" | "activity" | "waiting";
  /** Deux actions au plus, au survol (D-053, D-054). */
  actions?: SidebarAction[];
  /** L'élément va dans la barre d'onglets mobile (D-003, D-019). Lu par AppShell. */
  tabbar?: boolean;
  /** Sous-pages, sur un seul niveau (D-056). */
  children?: ReactNode;
  /**
   * Ouvre l'élément déplié, sous-pages visibles, tant que l'utilisateur ne l'a ni replié ni déplié : son choix,
   * mémorisé, l'emporte toujours. Relu à chaque rendu, jamais mémorisé (D-696, comme `Sidebar.TreeItem`, D-420).
   */
  defaultExpanded?: boolean;
}

export interface SidebarTreeItemProps {
  id: string;
  title: string;
  subtitle?: string;
  /** Étiquette à droite de la ligne 2. */
  meta?: string;
  /**
   * État à droite de la ligne 1 : `warning`, triangle « À traiter » ; `success`, point vert de 8 px « Terminé avec
   * succès », à la place du point de non-lu (D-545).
   */
  status?: "warning" | "success";
  /** Point de non-lu (D-044). */
  unread?: boolean;
  /** Point vert « En cours », le même que `Sidebar.Item` (D-055, D-385). */
  indicator?: "activity";
  /** Entrées du menu « … » (`DropdownMenu.Item`…). */
  actions?: ReactNode;
  /**
   * Actions en bouton-icône, avant le « … » : visibles au survol, au focus et sur l'élément sélectionné, comme le
   * « … ». Deux boutons au plus en tout : une seule avec `actions`, deux sans (D-053, D-381). Une action ici n'est
   * pas répétée dans le menu.
   */
  quickActions?: SidebarAction[];
  /**
   * Ouvre l'élément déplié tant que l'utilisateur ne l'a ni replié ni déplié lui-même (D-420). Son choix, mémorisé,
   * l'emporte toujours. Défaut : replié, sauf si un enfant est la page courante.
   */
  defaultExpanded?: boolean;
  /**
   * Renommage sur place (D-489) : F2 sur la ligne, ou le bouton « Renommer » (crayon, compté dans les deux boutons
   * de la ligne), ouvre un champ à la place du titre, texte sélectionné. Entrée ou un clic à côté enregistre, Échap
   * annule ; titre vide refusé ; sans changement, pas d'appel. Une promesse rejetée garde le champ ouvert (InlineEdit).
   */
  onRename?: (title: string) => void | Promise<unknown>;
  /** Longueur maximale du nom, dépassable comme `InlineEdit` : au-delà, compteur en erreur, enregistrement refusé (D-489). */
  renameMaxLength?: number;
  /**
   * Une seule ligne, à la hauteur d'un élément (D-626) : titre à gauche, `meta` en étiquette grise à droite, puis les
   * signes d'état ; `subtitle` n'est pas affiché. Pour une longue liste qu'on parcourt du regard, comme les sessions
   * d'agent.
   */
  compact?: boolean;
  /**
   * État en tête de ligne, avec `compact` (D-628) : une icône devant le titre remplace les points de droite (`unread`,
   * `indicator`, `status` ne s'affichent plus). `idle` : bulle, au repos ; `running` : roue en `--running` ;
   * `question` : bulle avec « ? » en `--warning` ; `done` : coche en `--success` ; `error` : alerte en `--danger`.
   */
  state?: "idle" | "running" | "question" | "done" | "error";
  /** Enfants, sur un seul niveau (D-042, D-043). */
  children?: ReactNode;
}

export interface SidebarSectionProps {
  id: string;
  title: string;
  /** Éléments affichés avant « Afficher plus (n) » (D-045). Défaut : 5 ; aucune limite avec `placement="bottom"`. */
  limit?: number;
  /**
   * `bottom` : section calée en bas de la bande, au-dessus du pied, sous un filet (D-763). Pour les agents. Elle prend
   * la moitié de la hauteur au plus, puis défile seule ; son titre et ses actions restent en place.
   */
  placement?: "bottom";
  /**
   * Actions du titre de la section, à droite : boutons-icônes, deux au plus, par exemple « + » pour créer un élément.
   * Toujours visibles (D-763). Bande repliée, elles prennent la place du titre. Sur une section d'entité : au survol, au
   * focus clavier et menu ouvert, comme celles d'un élément.
   */
  actions?: SidebarAction[];
  /** @deprecated Sans effet depuis 2.6.0 : toute section qui déborde défile seule (D-623). */
  scroll?: boolean;
  /**
   * Section d'entité (D-692) : une personne, un agent ou un compte, avec ses éléments dessous. Le titre devient une
   * ligne d'élément : cet avatar (24 px, masqué aux lecteurs d'écran, le nom est écrit à côté), le titre en `--fg`, le
   * chevron, puis `count` ou `indicator`. La section reste affichée sans élément, sans chevron, ses actions au survol ;
   * des sections d'entité voisines forment un seul arbre (D-693).
   */
  avatar?: ReactElement<AvatarProps>;
  /** Section d'entité : compteur gris à droite du titre, « 99+ » au-delà (D-044, D-692). Exclu avec `indicator`. */
  count?: number;
  /** Nom du compteur, lu et montré en info-bulle (« 2 questions vous attendent »). */
  countLabel?: string;
  /** Section d'entité : point « En cours » qui pulse, celui de `Sidebar.Item` (D-055, D-692). Exclu avec `count`. */
  indicator?: "activity";
  children?: ReactNode;
}

export interface SidebarAccountProps {
  name: string;
  /** Plan ou rôle, en gris. */
  detail?: string;
  /** Lettre ou image, dans un carré de 20 px. Défaut : première lettre du nom. */
  avatar?: ReactNode;
  onSettings: () => void;
  /** Entrées du menu du compte (D-046). Sans entrée : simple étiquette. */
  menu?: ReactNode;
}

export interface SidebarWorkspaceEntry {
  id: string;
  name: string;
}

export interface SidebarWorkspaceProps {
  /** Les espaces proposés, dans l'ordre voulu (les plus récents d'abord, par exemple). */
  workspaces: SidebarWorkspaceEntry[];
  /** Espace ouvert. */
  currentId: string;
  /** Appelé quand l'utilisateur choisit un autre espace. */
  onChange: (id: string) => void;
  /** Entrées `DropdownMenu.Item` après un trait : « Créer un espace… », « Ouvrir un autre dossier… » (D-231). */
  actions?: ReactNode;
  isDisabled?: boolean;
  /** Icône de l'espace, à la place du dossier par défaut (D-379). Une icône, jamais un avatar. */
  icon?: ReactNode;
}

export interface SidebarProps {
  /** Page courante. */
  selectedId: string;
  onSelectionChange: (id: string) => void;
  /**
   * Recherche de l'app (D-760). AppShell la place à côté du bouton de repli ; bande repliée, une icône en tête. L'app
   * ouvre sa palette de commandes dans `onPress` et écoute elle-même le raccourci.
   */
  search?: SidebarSearch;
  /** Pied : compte et réglages. */
  account: ReactElement<SidebarAccountProps>;
  /** Entrées fixes du bas, au-dessus du compte : des `Sidebar.Item`, 3 au plus (D-230). */
  footer?: ReactNode;
  /** Sélecteur d'espace de travail, entre les entrées fixes et le compte (D-231, D-232). */
  workspace?: ReactElement<SidebarWorkspaceProps>;
  /** `Sidebar.Item` et `Sidebar.Section`. */
  children: ReactNode;
}

/* ---------- Contexte ---------- */
/** Entrées masquées dans la feuille « Plus » d'AppShell : déjà dans la barre d'onglets (D-019). */
export const HiddenNavIds = createContext<ReadonlySet<string>>(new Set());

interface Ctx {
  selectedId: string;
  isExpanded: (id: string) => boolean;
  toggle: (id: string) => void;
  showAll: (sectionId: string) => boolean;
  setShowAll: (sectionId: string, v: boolean) => void;
  containsSelected: (children: ReactNode) => boolean;
}
const SidebarCtx = createContext<Ctx | null>(null);
const useSidebar = () => useContext(SidebarCtx)!;

/** Position dans l'arbre visuel : profondeur et dernier enfant (pour le coude, D-042). */
const Depth = createContext<{ depth: number; last: boolean }>({ depth: 0, last: false });

type AnyProps = { id?: string; children?: ReactNode; title?: string; defaultExpanded?: boolean };
function walk(children: ReactNode, fn: (el: ReactElement<AnyProps>, parents: string[]) => void, parents: string[] = []) {
  Children.forEach(children, (child) => {
    if (!isValidElement<AnyProps>(child)) return;
    fn(child, parents);
    if (child.props.children && typeof child.props.children !== "string") walk(child.props.children, fn, child.props.id ? [...parents, child.props.id] : parents);
  });
}

const SECTION_MARK = Symbol("SidebarSection");

/**
 * `aria-current="page"` sur la ligne de la page courante (Sidebar.spec.md, Accessibilité).
 * TreeItem ne transmet pas cet attribut : on le pose sur l'élément du DOM, à chaque rendu.
 */
function useCurrentPageRef(id: string) {
  const isCurrent = useContext(SidebarCtx)?.selectedId === id;
  return (el: HTMLDivElement | null) => {
    if (!el) return;
    if (isCurrent) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  };
}

/* ---------- Sidebar ---------- */
export function Sidebar({ selectedId, onSelectionChange, search, account, footer, workspace, children }: SidebarProps) {
  const m = useMessages();
  const host = useContext(SidebarHost);
  // Bande repliée (D-761) : les mêmes lignes, sans leur texte.
  const rail = host === "rail";
  // Clic droit, appui long sur tactile, Maj+F10 ou touche Menu : menu « … » de l'élément (D-007, D-053).
  const { rowMenuProps, onKey: onRowMenuKey } = useRowMenu();
  // Ce que l'utilisateur a déplié ou replié est mémorisé (D-007, D-043, D-056) ;
  // les sections sont dépliées par défaut, les éléments repliés, sauf `defaultExpanded` (D-420).
  const [open, setOpen] = useStoredState<Record<string, boolean>>("sidebar:open", {});
  const [more, setMore] = useStoredState<Record<string, boolean>>("sidebar:show-all", {});

  const { sections, entities, ancestors, expandable, preferred, ids } = useMemo(() => {
    const sections = new Set<string>();
    const entities = new Set<string>();
    const ids: string[] = [];
    const expandable = new Set<string>();
    // Éléments ouverts dépliés par l'app (`defaultExpanded`, D-420), relus à chaque rendu, jamais mémorisés.
    const preferred = new Set<string>();
    let ancestors: string[] = [];
    walk([children, footer], (el, parents) => {
      const id = el.props.id;
      if (!id) return;
      ids.push(id);
      if ((el.type as { [SECTION_MARK]?: boolean })[SECTION_MARK]) {
        sections.add(id);
        if ((el.props as { avatar?: unknown }).avatar) entities.add(id);
      }
      else if (el.props.children && typeof el.props.children !== "string") expandable.add(id);
      if (el.props.defaultExpanded) preferred.add(id);
      if (id === selectedId) ancestors = parents;
    });
    return { sections, entities, ancestors, expandable, preferred, ids: ids.join("\u0001") };
  }, [children, footer, selectedId]);

  const byDefault = (id: string) => sections.has(id) || ancestors.includes(id) || preferred.has(id);
  const isExpanded = (id: string) => open[id] ?? byDefault(id);
  // Bande repliée : le titre d'une section n'est plus là pour la déplier, ses éléments restent donc visibles (D-761).
  const expandedKeys = useMemo(
    () => new Set<Key>([...sections, ...expandable].filter((id) => (rail && sections.has(id) && !entities.has(id)) || (open[id] ?? (sections.has(id) || ancestors.includes(id) || preferred.has(id))))),
    [sections, entities, expandable, open, ancestors, preferred, rail],
  );

  // Contexte stable tant que la sélection, ce qui est déplié et la forme du menu ne changent pas (D-693) : un nouveau
  // rendu de l'app ne rend plus chaque ligne, ni ne reconstruit chaque arbre.
  const shape = [[...sections], ancestors, [...preferred]].map((ids) => ids.join("\u0001")).join("\u0002");
  const ctx = useMemo<Ctx>(() => {
    const byDefault = new Set(shape.split(/[\u0001\u0002]/).filter(Boolean));
    const expanded = (id: string) => open[id] ?? byDefault.has(id);
    return {
      selectedId,
      isExpanded: expanded,
      toggle: (id) => setOpen({ ...open, [id]: !expanded(id) }),
      showAll: (id) => more[id] ?? false,
      setShowAll: (id, v) => setMore({ ...more, [id]: v }),
      containsSelected: (c) => {
        let found = false;
        walk(c, (el) => {
          if (el.props.id === selectedId) found = true;
        });
        return found;
      },
    };
  }, [selectedId, open, more, setOpen, setMore, shape]);

  const onSelect = (keys: Selection) => {
    if (keys === "all") return;
    const key = [...keys][0];
    if (key === undefined) return;
    const id = String(key);
    // Lignes techniques : titre de section, « Afficher plus », ligne résumé.
    if (sections.has(id)) return rail && !entities.has(id) ? undefined : ctx.toggle(id);
    if (id.endsWith("::more")) return ctx.setShowAll(id.slice(0, -6), !ctx.showAll(id.slice(0, -6)));
    if (id.endsWith("::summary")) return ctx.toggle(id.slice(0, -9));
    // Un clic sur l'élément sélectionné ne fait rien (D-039).
    if (id !== selectedId) onSelectionChange(id);
  };

  // « toggle » : la sélection ne suit pas le focus. Les flèches déplacent le focus,
  // Entrée, Espace ou un clic sélectionnent (Sidebar.spec.md, Clavier).
  // `disallowEmptySelection` : recliquer l'élément sélectionné ne le désélectionne pas (D-039).
  const treeProps = {
    selectionMode: "single",
    selectionBehavior: "toggle",
    disallowEmptySelection: true,
    selectedKeys: [selectedId],
    onSelectionChange: onSelect,
    expandedKeys,
    onExpandedChange: (keys: Set<Key>) => {
      const next = { ...open };
      for (const id of [...sections, ...expandable]) {
        if (rail && sections.has(id) && !entities.has(id)) continue;
        const now = keys.has(id);
        if (now !== isExpanded(id)) next[id] = now;
      }
      setOpen(next);
    },
  } as const;
  // Chaque section défile seule quand elle déborde (D-622, D-623) : une section est un arbre à part, à sa hauteur, qui
  // rétrécit et prend sa propre barre de défilement quand le menu manque de place ; les entrées hors section restent en
  // place. Le partage de la hauteur suit la taille des sections : une longue liste cède plus qu'une courte.
  // Les sections d'entité qui se suivent (D-692) forment un seul arbre, qui défile d'un bloc (D-693) : une entité
  // sans élément ne coûte pas un arbre de plus.
  type Group = { section: boolean; entity?: boolean; title?: string | undefined; nodes: ReactNode[] };
  const groups: Group[] = [];
  // Sections calées en bas (D-763) : les agents.
  const bottom: Group[] = [];
  for (const child of Children.toArray(children)) {
    const isSection = isValidElement<AnyProps>(child) && Boolean((child.type as { [SECTION_MARK]?: boolean })[SECTION_MARK]);
    const entity = isSection && Boolean((child as ReactElement<{ avatar?: unknown }>).props.avatar);
    const title = isSection ? (child as ReactElement<AnyProps>).props.title : undefined;
    if (isSection && (child as ReactElement<SidebarSectionProps>).props.placement === "bottom") {
      bottom.push({ section: true, title, nodes: [child] });
      continue;
    }
    const last = groups[groups.length - 1];
    if (entity && last?.entity) {
      last.nodes.push(child);
      last.title = [last.title, title].filter(Boolean).join(", ");
    } else if (isSection) groups.push({ section: true, entity, title, nodes: [child] });
    else if (last && !last.section) last.nodes.push(child);
    else groups.push({ section: false, nodes: [child] });
  }
  // Les entrées fixes masquées (déjà dans la barre d'onglets mobile, D-019) ne laissent pas d'arbre vide.
  const hidden = useContext(HiddenNavIds);
  let hasFooter = false;
  Children.forEach(footer, (c) => {
    if (isValidElement<AnyProps>(c) && !(c.props.id && hidden.has(c.props.id))) hasFooter = true;
  });

  const navRef = useRef<HTMLElement>(null);
  const glideRef = useRef<HTMLSpanElement>(null);
  useSlidingSelection(navRef, glideRef, selectedId, ids);
  const scroller = cx("overflow-auto px-2 outline-none", rail ? "[scrollbar-width:none]" : "[scrollbar-width:thin]");

  return (
    <SidebarCtx.Provider value={ctx}>
      <nav
        ref={navRef}
        aria-label={m.mainNavigation}
        data-sidebar-rail={rail || undefined}
        style={NAV_SIZES}
        className="socle-side relative isolate flex h-full min-h-0 flex-col bg-surface-side font-sans text-md text-fg"
        {...rowMenuProps}
        onKeyDownCapture={(e) => onRowMenuKey(e)}
      >
        {/* Fond prêté pendant un changement de page : il glisse d'une ligne à l'autre, sous les lignes (D-762). */}
        <span ref={glideRef} aria-hidden data-sidebar-glide="" className="pointer-events-none absolute top-0 left-0 -z-10 rounded-md bg-selected opacity-0" />
        {search && host !== "bar" && (
          <div className="flex shrink-0 px-2 pt-2">
            <SearchButton {...search} iconOnly={rail} />
          </div>
        )}
        <div className="flex min-h-[60px] flex-1 flex-col pt-1 pb-1.5">
          {groups.map((group, index) =>
            group.section ? (
              // Une section : à sa hauteur, elle rétrécit au besoin et défile en elle-même.
              <Tree key={index} {...treeProps} aria-label={group.title ?? m.mainNavigation} data-sidebar-section="" className={cx("min-h-0 shrink", scroller)}>
                {group.nodes}
              </Tree>
            ) : (
              // Entrées hors section : seules, elles ont toute la hauteur ; suivies d'une section, elles restent en place
              // et ne défilent elles-mêmes qu'au-delà de la moitié de cette zone.
              <Tree key={index} {...treeProps} aria-label={m.mainNavigation} data-sidebar-fixed="" className={cx(groups.length > 1 ? "max-h-[50%] shrink-0" : "min-h-0 shrink", scroller)}>
                {group.nodes}
              </Tree>
            ),
          )}
        </div>
        {bottom.length > 0 && (
          <div className="flex max-h-[52%] min-h-0 shrink-0 flex-col border-t border-line pt-1.5 pb-2">
            {bottom.map((group, index) => (
              <Tree key={index} {...treeProps} aria-label={group.title ?? m.mainNavigation} data-sidebar-section="" className={cx("min-h-0 shrink", scroller)}>
                {group.nodes}
              </Tree>
            ))}
          </div>
        )}
        {/* Pied (D-232) : entrées fixes, espace de travail, compte ; un seul trait au-dessus. */}
        <div className="flex shrink-0 flex-col border-t border-line px-2 py-1.5">
          {hasFooter && (
            <Tree {...treeProps} aria-label={m.footerNavigation} className="outline-none">
              {footer}
            </Tree>
          )}
          {workspace}
          {account}
        </div>
      </nav>
    </SidebarCtx.Provider>
  );
}

/** Ligne de 32 px dans la bande, à toutes les densités (D-760) ; elle suit la taille du texte. */
const NAV_SIZES = { "--row-h": "round(calc(32px * var(--text-scale, 1)), 1px)" } as CSSProperties;

/* ---------- Lignes ---------- */
const rowBase = cx(
  // socle-nav-item : barre de l'entrée active si le thème le demande (navIndicator « bar », D-337).
  "socle-nav-item group relative mb-px flex cursor-default items-center rounded-md px-2 font-[470] text-fg outline-none select-none",
  "data-hovered:bg-hover data-hovered:text-fg",
  // Sélection : fond fixe au survol (D-039). Il se retire (`--nav-selected`) pendant que le fond prêté glisse (D-762).
  "data-selected:bg-(--nav-selected,var(--selected)) data-selected:font-[560] data-selected:text-fg data-selected:data-hovered:bg-(--nav-selected,var(--selected))",
  // Texte de l'entrée active : --side-selected-fg (D-337), repris par tout ce qui est en --fg dans la ligne.
  "data-selected:[--fg:var(--side-selected-fg)]",
  // Anneau de focus posé dans la ligne : il ne touche jamais la ligne voisine (D-395).
  // Pas `focusRing` suivi d'un décalage : son `-outline-offset-1` l'emporterait.
  "outline-focus data-focus-visible:outline-1 data-focus-visible:outline-solid data-focus-visible:-outline-offset-2",
);

/** Colonne des icônes : 20 px. Son centre est à 26 px du bord de la bande, ouverte ou repliée : rien ne saute (D-761). */
/* `socle-side-lead` : une image ou un dessin plein y prend la taille commune de la bande (D-880, styles.css). */
const LEAD = "socle-side-lead inline-grid w-5 shrink-0 place-items-center [&>svg]:size-[17px]";

/** Bande repliée, élément sans icône : la première lettre de son nom, dans un carré. */
function Letter({ text }: { text: string }) {
  return (
    <span aria-hidden className="inline-grid size-(--side-full) place-items-center rounded-sm bg-selected text-xs font-semibold text-fg-2">
      {workspaceInitial(text)}
    </span>
  );
}

/** Bande repliée : compteur dans le coin de l'icône. */
function CornerCount({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute top-0 right-0 box-border grid h-4 min-w-4 place-items-center rounded-[5px] bg-accent px-1 text-[10px] leading-none font-semibold text-accent-fg tabular-nums">{children}</span>
  );
}

/** Bande repliée : point ou petite icône d'état dans le coin de l'icône. */
function CornerSign({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span role="img" aria-label={label} className="pointer-events-none absolute top-1 right-1 grid place-items-center text-fg-2 [&>svg]:size-2.5">
      {children}
    </span>
  );
}

/** Menu de la ligne : le dernier de ses deux boutons qui en ouvre un (en général « … »). */
const rowMenuOf = (actions: SidebarAction[] | undefined) => actions?.slice(0, 2).reverse().find((a) => a.menu);

/**
 * Bande repliée : le menu « … » de la ligne reste au clic droit, à l'appui long et à Maj+F10. Son bouton n'est visible
 * qu'au focus clavier ; il n'y a pas la place pour les autres actions (D-761).
 */
function CornerMenu({ label, menu }: { label: string; menu: ReactNode }) {
  return (
    <RowActions className="pointer-events-none absolute inset-y-0 right-0 flex items-center rounded-sm bg-surface-side opacity-0 focus-within:opacity-100">
      <DropdownMenu label={label} placement="bottom start" trigger={<SmallAction action={{ icon: <MoreHorizontal />, label }} rowMenu />}>
        {menu}
      </DropdownMenu>
    </RowActions>
  );
}

/**
 * Trait et coude qui relient un enfant à son parent (D-042).
 * `last` arrive en prop, et la ligne ne le monte que sous un parent (`depth` > 0) : React Aria rend `TreeItemContent` depuis sa collection, hors du
 * `Depth.Provider` posé par `withDepth`. Seule la ligne (`Item`, `TwoLine`) lit le contexte, au bon endroit (D-420).
 */
function Connector({ last }: { last: boolean }) {
  // Le trait couvre aussi le pixel qui sépare deux lignes : il reste continu d'un enfant à l'autre.
  return (
    <span aria-hidden className="pointer-events-none absolute top-0 left-[18px] h-[calc(100%+1px)] w-3">
      {last ? (
        <span className="absolute top-0 left-0 h-1/2 w-2 rounded-bl-[6px] border-b border-l border-tree-line" />
      ) : (
        <>
          <span className="absolute top-0 left-0 h-full border-l border-tree-line" />
          <span className="absolute top-1/2 left-0 w-2 border-t border-tree-line" />
        </>
      )}
    </span>
  );
}

function withDepth(children: ReactNode, depth: number) {
  const list = Children.toArray(children).filter(isValidElement);
  return list.map((child, i) => (
    <Depth.Provider key={(child as ReactElement<AnyProps>).props.id ?? i} value={{ depth, last: i === list.length - 1 }}>
      {child}
    </Depth.Provider>
  ));
}

/**
 * Au survol, au focus, et tant que leur menu est ouvert : il reste ancré à son bouton (appui long, Maj+F10).
 * `always` : actions du titre d'une section, toujours visibles, plus grandes (D-763).
 * Mémorisé : la ligne du titre se rend à chaque changement de sélection, pas ses boutons (D-572).
 */
const Actions = memo(function Actions({ actions, always = false }: { actions: SidebarAction[]; always?: boolean }) {
  const shown = actions.slice(0, 2);
  // Le dernier menu (en général « … ») s'ouvre aussi au clic droit, à l'appui long et à Maj+F10.
  const rowMenu = shown.map((a) => Boolean(a.menu)).lastIndexOf(true);
  const render = (a: SidebarAction) =>
    a.menu ? (
      <DropdownMenu key={a.label} label={a.label} placement="bottom end" trigger={<SmallAction action={a} rowMenu={shown.indexOf(a) === rowMenu} large={always} />}>
        {a.menu}
      </DropdownMenu>
    ) : (
      <SmallAction key={a.label} action={a} large={always} />
    );
  if (always) return <>{shown.map(render)}</>;
  const hover = shown.filter((a) => !a.pinned);
  const pinned = shown.filter((a) => a.pinned);
  return (
    <>
      {hover.length > 0 && (
        <RowActions className="hidden items-center gap-0.5 group-data-focus-visible:flex group-data-hovered:flex group-data-menu-open:flex">{hover.map(render)}</RowActions>
      )}
      {/* Toujours visibles (D-625), après celles du survol. */}
      {pinned.length > 0 && <span className="flex items-center gap-0.5">{pinned.map(render)}</span>}
    </>
  );
});

/**
 * Action imbriquée : 22 px, rayon 4 px (D-040, D-053) ; `large` : 28 px, pour le titre d'une section (D-763).
 * `shortcut` : raccourci que Socle gère lui-même (F2, D-489).
 */
function SmallAction({ action, rowMenu, shortcut, large = false }: { action: SidebarAction; rowMenu?: boolean; shortcut?: string; large?: boolean }) {
  return (
    <Tooltip content={action.label} {...(shortcut ? { shortcut } : {})}>
      <Button
        aria-label={action.label}
        {...(rowMenu ? { "data-row-menu": "" } : {})}
        {...(action.onPress ? { onPress: action.onPress } : {})}
        className={cx(buttonReset, "inline-grid shrink-0 place-items-center text-fg-2 data-hovered:bg-selected data-hovered:text-fg", large ? "size-7 rounded-md" : "size-[22px] rounded-sm", focusRing)}
      >
        <span className={cx("inline-grid place-items-center", large ? "size-4 [&>svg]:size-4" : "size-3.5 [&>svg]:size-3.5")}>{action.icon}</span>
      </Button>
    </Tooltip>
  );
}

const INDICATORS = {
  external: { icon: <ExternalArrow size={14} />, label: "opensInBrowser" },
  locked: { icon: <Lock size={14} />, label: "readOnly" },
  // Point gris qui pulse (D-395) : le vert se lisait comme « terminé ». Fixe si le système réduit les animations.
  activity: { icon: <span data-activity="" className="size-2 rounded-full bg-side-fg-3 animate-pulse motion-reduce:animate-none" />, label: "activity" },
  // Attend l'utilisateur, sur un élément sans carré d'identité (D-764).
  waiting: { icon: <span className="size-2 rounded-full bg-accent" />, label: "toDo" },
} as const;

/* ---------- Sidebar.Item ---------- */
/**
 * Contenu d'une ligne, mémorisé (D-479) : React Aria rend à nouveau toutes les lignes quand la sélection change ;
 * une ligne dont les propriétés ne changent pas garde alors son icône, son libellé, ses info-bulles et ses actions.
 */
const ItemBody = memo(function ItemBody({ depth, last, hue, tile, icon, label, hasKids, isExpanded, indicator, count, actions }: {
  depth: number;
  last: boolean;
  hue: SidebarItemProps["hue"];
  tile: SidebarItemProps["tile"];
  icon: ReactNode;
  label: string;
  hasKids: boolean;
  isExpanded: boolean;
  indicator: SidebarItemProps["indicator"];
  count: SidebarItemProps["count"];
  actions: SidebarItemProps["actions"];
}) {
  const m = useMessages();
  const rail = useContext(SidebarHost) === "rail";
  // Avec un carré d'identité, « au travail » et « attend » sont son anneau : rien à droite (D-764).
  const ring = tile && (indicator === "activity" || indicator === "waiting") ? indicator : undefined;
  const ind = indicator && !ring ? { icon: INDICATORS[indicator].icon, label: m[INDICATORS[indicator].label] } : null;
  const countText = count === undefined || ind ? null : count > 99 ? "99+" : count;
  const lead = tile ? (
    <SidebarMark icon={icon} logo={tile === "logo"} {...(hue ? { hue } : {})} {...(ring ? { indicator: ring } : {})} />
  ) : (
    <span {...hueStyle(hue)} className={cx(LEAD, hue && "socle-hue")} onLoad={markTone}>{rail && !icon ? <Letter text={label} /> : icon}</span>
  );
  if (rail) {
    const menu = rowMenuOf(actions);
    return (
      <>
        {lead}
        <OverflowTooltip text={label} textClass="sr-only" beside />
        {ind && <CornerSign label={ind.label}>{ind.icon}</CornerSign>}
        {countText !== null && <CornerCount>{countText}</CornerCount>}
        {menu && <CornerMenu label={menu.label} menu={menu.menu} />}
      </>
    );
  }
  return (
    <>
      {depth > 0 && <Connector last={last} />}
      {depth === 0 && lead}
      <OverflowTooltip text={label} textClass={cx("min-w-0 truncate", depth === 0 && "ml-[9px]")} beside />
      {hasKids && (
        <Button slot="chevron" aria-label={isExpanded ? m.collapseItem(label) : m.expandItem(label)} className={cx(buttonReset, "ml-1 inline-grid size-4 place-items-center rounded-sm text-fg-3 data-hovered:bg-selected")}>
          <ChevronRight size={12} className={cx("shrink-0", isExpanded && "rotate-90")} />
        </Button>
      )}
      <span className="flex-1" />
      {ind && (
        <HintTooltip label={ind.label} frameClass="ml-1 inline-grid w-[18px] shrink-0 place-items-center text-fg-3 group-data-selected:text-fg-2">
          {ind.icon}
        </HintTooltip>
      )}
      {countText !== null && (
        // Un compteur dit ce qui attend l'utilisateur : couleur d'accent, le seul nombre de la bande (D-766).
        <span className={cx("ml-1 min-w-[18px] shrink-0 text-center text-sm font-semibold text-accent-text tabular-nums", Boolean(actions?.length) && "group-data-focus-visible:hidden group-data-hovered:hidden group-data-menu-open:hidden")}>
          {countText}
        </span>
      )}
      {actions?.length ? <Actions actions={actions} /> : null}
    </>
  );
});

function Item({ id, icon, hue, tile, label, count, indicator, actions, children }: SidebarItemProps) {
  const { depth, last } = useContext(Depth);
  const rail = useContext(SidebarHost) === "rail";
  const hidden = useContext(HiddenNavIds);
  const currentRef = useCurrentPageRef(id);
  if (hidden.has(id)) return null;
  const hasKids = Boolean(children);
  return (
    <TreeItem ref={currentRef} id={id} textValue={label} className={cx(rowBase, "h-(--row-h)", depth > 0 && !rail && "pl-[37px]")}>
      <TreeItemContent>
        {({ isExpanded }) => (
          <ItemBody depth={depth} last={last} hue={hue} tile={tile} icon={icon} label={label} hasKids={hasKids} isExpanded={isExpanded} indicator={indicator} count={count} actions={actions} />
        )}
      </TreeItemContent>
      {hasKids && withDepth(children, depth + 1)}
    </TreeItem>
  );
}

/* ---------- Sidebar.TreeItem ---------- */
/** Le champ de renommage garde ses touches et ses clics : ni la navigation de l'arbre, ni la sélection de la ligne (D-489). */
const keepInside = (e: SyntheticEvent) => e.stopPropagation();
/** Touches de navigation gardées par le champ de renommage (D-489). */
const NAV_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
/** Lignes qui écoutent déjà F2 : l'écoute est posée une fois par élément du DOM. */
const withF2 = new WeakSet<HTMLElement>();

/**
 * Contenu d'une ligne sur deux lignes, sous React.memo (D-572) : changer la sélection ou le survol redessine la ligne
 * de React Aria, pas son contenu, tant que ses props et celles de l'app ne changent pas.
 */
const TwoLineBody = memo(function TwoLineBody({
  depth,
  last,
  isExpanded,
  hasKids,
  title,
  subtitle,
  meta,
  status,
  unread,
  indicator,
  actions,
  quickActions,
  onRename,
  renameMaxLength,
  renaming,
  setRenaming,
  editorRef,
  focusBack,
  compact,
  state,
}: { [K in "title" | "subtitle" | "meta" | "status" | "unread" | "indicator" | "actions" | "quickActions" | "onRename" | "renameMaxLength" | "compact" | "state"]: SidebarTreeItemProps[K] } & {
  depth: number;
  last: boolean;
  isExpanded: boolean;
  hasKids: boolean;
  renaming: boolean;
  setRenaming: (renaming: boolean) => void;
  editorRef: RefObject<HTMLSpanElement | null>;
  focusBack: RefObject<HTMLElement | null>;
}) {
  const m = useMessages();
  const rail = useContext(SidebarHost) === "rail";
  const rename = onRename ? { icon: <Pencil />, label: m.renameItem(title), onPress: () => setRenaming(true) } : null;
  // Deux boutons au plus : « Renommer » compte parmi eux, avant les actions rapides (D-053, D-381, D-489).
  const quick = quickActions?.slice(0, (actions ? 1 : 2) - (rename ? 1 : 0)) ?? [];
  const hasButtons = Boolean(actions || rename || quick.length);
  // Icône d'état en tête (D-628), seulement en ligne compacte.
  const lead = compact && state ? <StateIcon state={state} /> : null;
  if (rail) {
    return (
      <>
        {lead ?? (
          <span className={LEAD}>
            <Letter text={title} />
          </span>
        )}
        <OverflowTooltip text={title} textClass="sr-only" beside />
        {lead ? null : status === "warning" ? (
          <CornerSign label={m.toDo}><span className="size-2 rounded-full bg-warning" /></CornerSign>
        ) : status === "success" ? (
          <CornerSign label={m.succeeded}><span className="size-2 rounded-full bg-success" /></CornerSign>
        ) : unread ? (
          <CornerSign label={m.unread}><span className="size-2 rounded-full bg-highlight" /></CornerSign>
        ) : indicator ? (
          <CornerSign label={m[INDICATORS[indicator].label]}>{INDICATORS[indicator].icon}</CornerSign>
        ) : null}
        {actions && <CornerMenu label={m.actionsOn(title)} menu={actions} />}
      </>
    );
  }
  return (
      <>
        {depth > 0 && <Connector last={last} />}
        {lead}
        <span className={cx("flex min-w-0 flex-1 flex-col", lead && "ml-[9px]")}>
          {/* Ligne du titre : hauteur fixe d'une ligne de texte (h-lh). Ni le « … » de 22 px,
              ni l'icône d'état ne la font grandir, au survol, au focus ou à la sélection (D-368). */}
          {renaming && onRename ? (
            // Champ à la place du titre, texte sélectionné à l'ouverture ; le texte ne bouge pas (D-322, D-489).
            // Il garde ses touches et ses clics.
            <span
              ref={editorRef}
              className="block min-w-0"
              onKeyDown={keepInside}
              onKeyUp={keepInside}
              onPointerDown={keepInside}
              onPointerUp={keepInside}
              onMouseDown={keepInside}
              onClick={keepInside}
              onFocus={(e) => {
                if (e.target instanceof HTMLInputElement && !e.target.dataset.renamed) {
                  e.target.dataset.renamed = "";
                  e.target.select();
                }
              }}
            >
              <InlineEdit
                value={title}
                label={m.renameField(title)}
                isRequired
                isEditing
                {...(renameMaxLength !== undefined ? { maxLength: renameMaxLength } : {})}
                onSave={onRename}
                onEditingChange={(editing) => {
                  if (editing) return;
                  const active = document.activeElement;
                  focusBack.current = !active || active === document.body ? editorRef.current?.closest<HTMLElement>("[role=row]") ?? null : null;
                  setRenaming(false);
                }}
              />
            </span>
          ) : (
          <span className="flex h-lh min-w-0 items-center gap-1.5">
            <OverflowTooltip text={title} textClass="min-w-0 truncate text-fg" beside />
            {hasKids && (
              <Button slot="chevron" aria-label={isExpanded ? m.collapseItem(title) : m.expandItem(title)} className={cx(buttonReset, "inline-grid size-4 shrink-0 place-items-center rounded-sm text-fg-3 data-hovered:bg-selected")}>
                <ChevronRight size={12} className={cx(isExpanded && "rotate-90")} />
              </Button>
            )}
            <span className="flex-1" />
            {/* Ligne compacte : l'étiquette à droite du titre, avant les signes d'état ; les actions prennent sa place (D-626). */}
            {compact && meta && (
              <span className={cx("shrink-0 text-xs text-fg-3 group-data-selected:text-fg-2", hasButtons && "group-data-focus-visible:hidden group-data-hovered:hidden group-data-menu-open:hidden")}>
                {meta}
              </span>
            )}
            {/* Signes d'état : quand les actions apparaissent (survol, focus clavier, menu ouvert), elles prennent
                leur place, comme pour le compteur d'un élément ; ensuite, les signes reviennent (D-393). */}
            {!lead && (indicator || unread || status) && (
              <span
                className={cx(
                  "flex shrink-0 items-center gap-1.5",
                  hasButtons &&
                    "group-data-focus-visible:hidden group-data-hovered:hidden group-data-menu-open:hidden",
                )}
              >
                {indicator && (
                  <HintTooltip label={m[INDICATORS[indicator].label]} frameClass="inline-grid place-items-center">
                    {INDICATORS[indicator].icon}
                  </HintTooltip>
                )}
                {/* Point de non-lu de 8 px, la taille du point « En cours » : les deux tombent dans la même colonne (D-421). */}
                {unread && status !== "success" && <span role="img" aria-label={m.unread} className="size-2 shrink-0 rounded-full bg-highlight" />}
                {/* Terminé avec succès : point vert, de la taille du non-lu, à sa place (D-545). */}
                {status === "success" && <span role="img" aria-label={m.succeeded} className="size-2 shrink-0 rounded-full bg-success" />}
                {status === "warning" && (
                  <span role="img" aria-label={m.toDo} className="text-warning">
                    <AlertTriangle size={14} />
                  </span>
                )}
              </span>
            )}
            {/* « … » à droite de la ligne du titre ; son icône s'aligne sur l'étiquette de la ligne 2 (D-368). */}
            {hasButtons && (
              <RowActions className="-mr-1 hidden gap-0.5 group-data-focus-visible:inline-flex group-data-hovered:inline-flex group-data-menu-open:inline-flex">
                {/* Deux boutons au plus : une action rapide avec le « … », deux sans lui (D-053, D-381) ;
                    « Renommer » en tête, avec son raccourci F2 (D-489). */}
                {rename && <SmallAction action={rename} shortcut="F2" />}
                {quick.map((a) => <SmallAction key={a.label} action={a} />)}
                {actions && (
                  <DropdownMenu label={m.actionsOn(title)} placement="bottom end" trigger={<SmallAction action={{ icon: <MoreHorizontal />, label: m.actionsOn(title) }} rowMenu />}>
                    {actions}
                  </DropdownMenu>
                )}
              </RowActions>
            )}
          </span>
          )}
          {!compact && (subtitle || meta) && (
            <span className="flex min-w-0 items-center gap-1.5 text-sm">
              <span className="min-w-0 flex-1 truncate text-fg-2">{subtitle}</span>
              {meta && <span className="shrink-0 text-xs text-fg-3 group-data-selected:text-fg-2">{meta}</span>}
            </span>
          )}
        </span>
      </>
  );
});

/** Icône d'état en tête d'une ligne compacte (D-628) : 16 px, dans la colonne des icônes de `Sidebar.Item`. */
function StateIcon({ state }: { state: NonNullable<SidebarTreeItemProps["state"]> }) {
  const m = useMessages();
  const [label, tone, glyph] =
    state === "running"
      ? [m.activityRunning, "text-running", <Spinner key="s" size="sm" decorative />]
      : state === "question"
        ? [m.toDo, "text-warning", <MessageCircleQuestion key="q" size={16} />]
        : state === "done"
          ? [m.activityDone, "text-success", <CircleCheck key="d" size={16} />]
          : state === "error"
            ? [m.activityStopped, "text-danger", <CircleAlert key="e" size={16} />]
            : [m.conversation, "text-fg-2", <MessageCircle key="i" size={16} />];
  return (
    <span role="img" aria-label={label} data-state={state} className={cx("inline-grid h-4 w-5 shrink-0 place-items-center [--spinner-fg:var(--running)]", tone)}>
      {glyph}
    </span>
  );
}

function TwoLine({ id, title, subtitle, meta, status, unread, indicator, actions, quickActions, onRename, renameMaxLength, compact, state, children }: SidebarTreeItemProps) {
  const m = useMessages();
  const { depth, last } = useContext(Depth);
  const ctx = useSidebar();
  const rail = useContext(SidebarHost) === "rail";
  const currentRef = useCurrentPageRef(id);
  const kids = Children.toArray(children).filter(isValidElement) as ReactElement<SidebarTreeItemProps>[];
  const unreadKids = kids.filter((k) => k.props.unread).length;
  const showSummary = kids.length > 0 && !ctx.isExpanded(id) && !rail;
  // Renommage sur place (D-489) : F2 sur la ligne ou le bouton « Renommer ».
  const [renaming, setRenaming] = useState(false);
  // Ligne à qui rendre le focus après Entrée ou Échap ; lue dans le DOM au moment de fermer le champ.
  const focusBack = useRef<HTMLElement | null>(null);
  const editorRef = useRef<HTMLSpanElement>(null);
  // Bande repliée : pas de place pour un champ (D-761).
  const canRename = Boolean(onRename) && !rail;
  const canRenameRef = useRef(canRename);
  canRenameRef.current = canRename;
  const rowRef = (el: HTMLDivElement | null) => {
    currentRef(el);
    if (!el || withF2.has(el)) return;
    // F2 sur la ligne elle-même (pas sur ses boutons) : React Aria ne transmet pas `onKeyDown` à la ligne.
    withF2.add(el);
    el.addEventListener("keydown", (e) => {
      if (e.key !== "F2" || e.target !== el || !canRenameRef.current) return;
      e.preventDefault();
      setRenaming(true);
    });
  };
  // Pendant la saisie, les flèches et Origine / Fin déplacent le curseur du champ : la ligne de React Aria les prend
  // en phase de capture (passage aux boutons de la ligne, repli). Arrêtées avant React, leur effet natif reste.
  useEffect(() => {
    if (!renaming) return;
    const onKey = (e: KeyboardEvent) => {
      if (NAV_KEYS.has(e.key) && e.target instanceof Node && editorRef.current?.contains(e.target)) e.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [renaming]);
  // Après Entrée ou Échap, le focus revient sur la ligne ; après un clic ailleurs, il reste où il est (D-489).
  useEffect(() => {
    const row = focusBack.current;
    if (renaming || !row) return;
    focusBack.current = null;
    row.focus();
  }, [renaming]);
  const row = (
    <TreeItem ref={rowRef} id={id} textValue={title} className={cx(rowBase, compact || rail ? "h-(--row-h)" : "box-border min-h-(--row2-h) py-1", depth > 0 && !rail && "pl-[37px]")}>
      <TreeItemContent>
        {({ isExpanded }) => (
          <TwoLineBody
            depth={depth}
            last={last}
            isExpanded={isExpanded}
            hasKids={kids.length > 0}
            title={title}
            subtitle={subtitle}
            meta={meta}
            status={status}
            unread={unread}
            indicator={indicator}
            actions={actions}
            quickActions={quickActions}
            onRename={onRename}
            renameMaxLength={renameMaxLength}
            renaming={renaming}
            setRenaming={setRenaming}
            editorRef={editorRef}
            focusBack={focusBack}
            compact={compact}
            state={state}
          />
        )}
      </TreeItemContent>
      {kids.length > 0 && withDepth(children, depth + 1)}
    </TreeItem>
  );
  if (!showSummary) return row;
  // Ligne résumé sous un parent replié (D-043) ; un clic la déplie.
  const label = m.childCount(kids.length);
  return (
    <>
      {row}
      <TreeItem id={`${id}::summary`} textValue={label} className={cx(rowBase, "h-6 pl-[37px] text-sm text-fg-3")}>
        <TreeItemContent>
          <Connector last />
          {label}
          {unreadKids > 0 && (
            <span className="text-side-highlight">
              &nbsp;· {m.unreadCount(unreadKids)}
            </span>
          )}
        </TreeItemContent>
      </TreeItem>
    </>
  );
}

/* ---------- Sidebar.Section ---------- */
function Section({ id, title, placement, limit = placement === "bottom" ? Infinity : 5, actions, avatar, count, countLabel, indicator, children }: SidebarSectionProps) {
  const m = useMessages();
  const ctx = useSidebar();
  const rail = useContext(SidebarHost) === "rail";
  const list = Children.toArray(children).filter(isValidElement);
  // L'élément sélectionné reste toujours visible (D-045).
  const all = ctx.showAll(id) || list.slice(limit).some((c) => ctx.containsSelected(c));
  const shown = all ? list : list.slice(0, limit);
  const rest = list.length - limit;
  const more = ctx.showAll(id) ? m.showLess : m.showMoreCount(rest);
  const countText = count === undefined ? null : count > 99 ? "99+" : String(count);
  // L'avatar de la sidebar a le fond `--selected` (D-169).
  const face = avatar ? (
    <span aria-hidden className="socle-side-entity inline-grid w-6 shrink-0 place-items-center [--avatar-bg:var(--selected)]">
      {cloneElement(avatar, { size: "sm" })}
    </span>
  ) : null;
  const menu = avatar && rail ? rowMenuOf(actions) : undefined;
  return (
    <TreeItem
      id={id}
      textValue={title}
      data-entity={avatar ? "" : undefined}
      className={cx(
        "group flex shrink-0 cursor-default items-center rounded-md",
        // Section d'entité : une ligne d'élément (D-368).
        avatar
          ? "relative mt-1 mb-px h-(--row-h) gap-2 px-2 text-fg data-hovered:bg-hover"
          : // Titre : ses actions restent en place quand la liste défile dessous (D-763).
            cx("sticky top-0 z-10 bg-surface-side text-sm font-[540] text-fg-2", placement !== "bottom" && "mt-2", rail ? "min-h-2.5 flex-col justify-center" : "h-[30px] pr-[3px] pl-2"),
        focusRing,
      )}
    >
      <TreeItemContent>
        {({ isExpanded }) =>
          rail ? (
            // Bande repliée (D-761) : l'avatar de l'entité ; sinon les actions du titre, ou un filet entre deux groupes.
            <>
              {face && <span className="-mx-0.5 inline-flex">{face}</span>}
              {avatar ? <OverflowTooltip text={title} textClass="sr-only" beside /> : <span className="sr-only">{title}</span>}
              {avatar && indicator ? <CornerSign label={m.activity}>{INDICATORS.activity.icon}</CornerSign> : null}
              {avatar && countText && !indicator ? <CornerCount>{countText}</CornerCount> : null}
              {menu && <CornerMenu label={menu.label} menu={menu.menu} />}
              {avatar ? null : actions?.length ? <Actions actions={actions} always /> : placement === "bottom" ? null : <span aria-hidden className="h-px w-5 bg-line" />}
            </>
          ) : (
            <>
              {face}
              <span className={cx("flex min-w-0 items-center gap-1", avatar && "font-medium")}>
                {avatar ? <OverflowTooltip text={title} beside /> : <span className="min-w-0 truncate">{title}</span>}
                {/* Une section d'entité vide n'a rien à replier : pas de chevron (D-693). Sur un titre déplié, il
                    n'apparaît qu'au survol et au focus : la liste se voit, elle n'a pas besoin d'un signe (D-763). */}
                {avatar && list.length === 0 ? null : (
                  <ChevronDown
                    size={12}
                    className={cx("shrink-0 text-fg-3", !isExpanded && "-rotate-90", !avatar && isExpanded && "opacity-0 group-data-focus-visible:opacity-100 group-data-hovered:opacity-100")}
                  />
                )}
              </span>
              <span className="flex-1" />
              {avatar && indicator ? (
                <HintTooltip label={m.activity} frameClass="mx-1 inline-grid place-items-center text-fg-3">
                  {INDICATORS.activity.icon}
                </HintTooltip>
              ) : null}
              {avatar && countText && !indicator ? (
                // Comme celui d'un élément : les actions du survol prennent sa place (D-053).
                <HintTooltip
                  label={countLabel ?? countText}
                  frameClass={cx(
                    "min-w-[18px] text-center text-sm font-semibold text-accent-text tabular-nums",
                    Boolean(actions?.length) && "group-data-focus-visible:hidden group-data-hovered:hidden group-data-menu-open:hidden",
                  )}
                >
                  {countText}
                </HintTooltip>
              ) : null}
              {actions?.length ? <Actions actions={actions} always={!avatar} /> : null}
            </>
          )
        }
      </TreeItemContent>
      {withDepth(shown, 0)}
      {rest > 0 && !list.slice(limit).some((c) => ctx.containsSelected(c)) && (
        <TreeItem id={`${id}::more`} textValue={more} className={cx(rowBase, "h-7 text-sm text-fg-3")}>
          <TreeItemContent>
            {rail ? (
              <>
                <span className={LEAD}><MoreHorizontal /></span>
                <OverflowTooltip text={more} textClass="sr-only" beside />
              </>
            ) : (
              more
            )}
          </TreeItemContent>
        </TreeItem>
      )}
    </TreeItem>
  );
}
(Section as unknown as Record<symbol, boolean>)[SECTION_MARK] = true;

/* ---------- Sidebar.Account ---------- */
function Account({ name, detail, avatar, onSettings, menu }: SidebarAccountProps) {
  const m = useMessages();
  const rail = useContext(SidebarHost) === "rail";
  // Un carré, comme les agents (D-764) : la lettre du nom, ou l'image de l'app.
  const face = (
    <span className="inline-grid w-5 shrink-0 place-items-center">
      <span aria-hidden={avatar ? undefined : true} className="inline-grid size-(--side-full) place-items-center overflow-hidden rounded-sm bg-selected text-xs font-semibold text-fg [&>*]:size-full [&>img]:object-cover">
        {avatar ?? workspaceInitial(name)}
      </span>
    </span>
  );
  const settings = <IconButton icon={<Settings />} label={m.settings} shortcut="Mod+," onPress={onSettings} tooltipPlacement={rail ? "end" : "top"} />;
  const who = rail ? (
    <>
      {face}
      <OverflowTooltip text={name} textClass="sr-only" beside />
    </>
  ) : (
    <>
      {face}
      <span className="ml-[9px] min-w-0 truncate text-fg">{name}</span>
      {detail && <span className="ml-1 shrink-0 text-sm text-fg-3">· {detail}</span>}
    </>
  );
  const row = cx("box-border flex h-(--row-h) min-w-0 cursor-default items-center px-2 font-[470]", rail ? "w-full" : "flex-1");
  return (
    <div className={cx("flex", rail ? "flex-col" : "items-center gap-1")}>
      {menu ? (
        <DropdownMenu
          label={m.account}
          placement="top start"
          trigger={
            <Button className={cx(buttonReset, row, "rounded-md text-left data-hovered:bg-hover", focusRing)}>
              {who}
              {!rail && <ChevronsUpDown size={12} className="ml-1 shrink-0 text-fg-3" />}
            </Button>
          }
        >
          {menu}
        </DropdownMenu>
      ) : rail ? null : (
        <span className={row}>{who}</span>
      )}
      {/* La roue tombe sur la colonne de droite de la bande (compteurs, « + ») dans les deux densités (D-394). */}
      <span className={cx("flex shrink-0 justify-center", rail ? "h-(--row-h) items-center" : "mr-[3px] w-7")}>{settings}</span>
    </div>
  );
}

/* ---------- Sidebar.Workspace (D-231, D-369) ---------- */
/**
 * Lettre du repère d'un espace : la première lettre ou le premier chiffre de son nom.
 * @deprecated Depuis 1.1.0 : `Sidebar.Workspace` n'a plus de repère (D-369). Retrait prévu en 2.0.0.
 */
export function workspaceInitial(name: string): string {
  const ch = Array.from(name).find((c) => /[\p{L}\p{N}]/u.test(c));
  return (ch ?? "·").toLocaleUpperCase();
}

function Workspace({ workspaces, currentId, onChange, actions, isDisabled, icon }: SidebarWorkspaceProps) {
  const m = useMessages();
  const rail = useContext(SidebarHost) === "rail";
  const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0];
  if (!current) return null;
  // Une icône de dossier, dans la colonne des icônes : les trois lignes du pied s'alignent
  // (entrée fixe : icône, espace : icône, compte : avatar). Jamais d'avatar pour l'espace (D-369, D-379).
  const who = (
    <>
      <span aria-hidden className={cx(LEAD, "text-fg-2")}>
        {icon ?? <Folder />}
      </span>
      <OverflowTooltip text={current.name} textClass={rail ? "sr-only" : "ml-[9px] min-w-0 truncate"} beside={rail} />
    </>
  );
  // Un seul espace et aucune action : simple étiquette (comme le compte, D-046).
  if (workspaces.length < 2 && !actions) {
    return (
      <span className="flex h-(--row-h) min-w-0 items-center px-2 font-[470] text-fg">
        <span className="sr-only">{m.workspaceLabel}</span>
        {who}
      </span>
    );
  }
  return (
    <DropdownMenu
      label={m.workspaces}
      placement="top start"
      trigger={
        <Button
          aria-label={m.workspaceSwitch(current.name)}
          {...(isDisabled ? { isDisabled } : {})}
          className={cx(
            buttonReset,
            "flex h-(--row-h) w-full min-w-0 cursor-default items-center rounded-md px-2 text-left font-[470] text-fg data-disabled:opacity-40 data-hovered:bg-hover data-pressed:bg-hover",
            focusRing,
          )}
        >
          {who}
          {!rail && <span className="flex-1" />}
          {/* Le chevron tombe sur la colonne de droite de la bande, celle des compteurs et de la roue (D-394). */}
          {!rail && (
            <span aria-hidden className="inline-grid w-[18px] shrink-0 place-items-center text-fg-3">
              <ChevronsUpDown size={12} />
            </span>
          )}
        </Button>
      }
    >
      <DropdownMenu.Section
        title={m.workspaces}
        selectionMode="single"
        selectedKeys={[current.id]}
        onSelectionChange={(keys) => {
          const id = [...keys][0];
          if (id !== undefined && String(id) !== current.id) onChange(String(id));
        }}
      >
        {workspaces.map((w) => (
          <DropdownMenu.Item key={w.id} id={w.id} label={w.name} />
        ))}
      </DropdownMenu.Section>
      {actions && <DropdownMenu.Separator />}
      {actions}
    </DropdownMenu>
  );
}

// Sous React.memo : une ligne dont les props ne changent pas ne se redessine pas quand la sélection change (D-572).
Sidebar.Item = memo(Item);
Sidebar.TreeItem = memo(TwoLine);
Sidebar.Section = Section;
/** Carré d'identité d'un agent, d'une personne ou d'un compte (D-764), pour `pageIcon` d'AppShell et ailleurs. */
Sidebar.Mark = SidebarMark;
Sidebar.Account = Account;
Sidebar.Workspace = Workspace;

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Sidebar.displayName = "Sidebar";
Object.assign(Sidebar.Item, { displayName: "Sidebar.Item" });
Object.assign(Sidebar.TreeItem, { displayName: "Sidebar.TreeItem" });
Object.assign(Section, { displayName: "Sidebar.Section" });
Object.assign(Account, { displayName: "Sidebar.Account" });
Object.assign(Workspace, { displayName: "Sidebar.Workspace" });
