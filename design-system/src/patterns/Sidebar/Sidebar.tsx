/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Sidebar.spec.md (v1 et v2 ; pied : D-230 à D-232).
 */
import { RowActions } from "../../lib/rowActivity";
import { Children, cloneElement, createContext, isValidElement, memo, useContext, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode, type RefObject, type SyntheticEvent } from "react";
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
import { Avatar, type AvatarProps } from "../../components/Avatar/Avatar";
import { HintTooltip, OverflowTooltip } from "../../components/Tooltip/OverflowTooltip";
import { InlineEdit } from "../../components/InlineEdit/InlineEdit";

/* ---------- Types ---------- */
export interface SidebarAction {
  icon: ReactNode;
  label: string;
  onPress?: () => void;
  /** Si fourni, l'action ouvre ce menu (`DropdownMenu.Item`…), par exemple pour « … ». */
  menu?: ReactNode;
  /**
   * Toujours visible, pas seulement au survol (D-625). Pour une action du titre de section qui montre un réglage de la
   * liste, comme un filtre ou un tri. Les autres actions de la ligne restent au survol.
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
  /** Compteur gris ; « 99+ » au-delà de 99 (D-044). Exclu avec `indicator`. */
  count?: number;
  /** Indicateur permanent (D-055). Exclu avec `count`. */
  indicator?: "external" | "locked" | "activity";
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
  /** Éléments affichés avant « Afficher plus (n) » (D-045). */
  limit?: number;
  /**
   * Actions du titre de la section, à droite : boutons-icônes de 22 px, deux au plus, par exemple « + » pour créer un
   * élément de la section. Visibles au survol, au focus clavier et menu ouvert, comme celles d'un élément (D-386, D-392).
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
  /** Initiales ou image. Défaut : initiales du nom. */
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
export function Sidebar({ selectedId, onSelectionChange, account, footer, workspace, children }: SidebarProps) {
  const m = useMessages();
  // Clic droit, appui long sur tactile, Maj+F10 ou touche Menu : menu « … » de l'élément (D-007, D-053).
  const { rowMenuProps, onKey: onRowMenuKey } = useRowMenu();
  // Ce que l'utilisateur a déplié ou replié est mémorisé (D-007, D-043, D-056) ;
  // les sections sont dépliées par défaut, les éléments repliés, sauf `defaultExpanded` (D-420).
  const [open, setOpen] = useStoredState<Record<string, boolean>>("sidebar:open", {});
  const [more, setMore] = useStoredState<Record<string, boolean>>("sidebar:show-all", {});

  const { sections, ancestors, expandable, preferred } = useMemo(() => {
    const sections = new Set<string>();
    const expandable = new Set<string>();
    // Éléments ouverts dépliés par l'app (`defaultExpanded`, D-420), relus à chaque rendu, jamais mémorisés.
    const preferred = new Set<string>();
    let ancestors: string[] = [];
    walk([children, footer], (el, parents) => {
      const id = el.props.id;
      if (!id) return;
      if ((el.type as { [SECTION_MARK]?: boolean })[SECTION_MARK]) sections.add(id);
      else if (el.props.children && typeof el.props.children !== "string") expandable.add(id);
      if (el.props.defaultExpanded) preferred.add(id);
      if (id === selectedId) ancestors = parents;
    });
    return { sections, ancestors, expandable, preferred };
  }, [children, footer, selectedId]);

  const byDefault = (id: string) => sections.has(id) || ancestors.includes(id) || preferred.has(id);
  const isExpanded = (id: string) => open[id] ?? byDefault(id);
  const expandedKeys = useMemo(
    () => new Set<Key>([...sections, ...expandable].filter((id) => open[id] ?? (sections.has(id) || ancestors.includes(id) || preferred.has(id)))),
    [sections, expandable, open, ancestors, preferred],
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
    if (sections.has(id)) return ctx.toggle(id);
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
  for (const child of Children.toArray(children)) {
    const isSection = isValidElement<AnyProps>(child) && Boolean((child.type as { [SECTION_MARK]?: boolean })[SECTION_MARK]);
    const entity = isSection && Boolean((child as ReactElement<{ avatar?: unknown }>).props.avatar);
    const title = isSection ? (child as ReactElement<AnyProps>).props.title : undefined;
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

  return (
    <SidebarCtx.Provider value={ctx}>
      <nav
        aria-label={m.mainNavigation}
        className="socle-side flex h-full min-h-0 flex-col bg-surface-side font-sans text-md text-fg"
        {...rowMenuProps}
        onKeyDownCapture={(e) => onRowMenuKey(e)}
      >
        <div className="flex min-h-0 flex-1 flex-col pt-1.5 pb-1.5">
          {groups.map((group, index) =>
            group.section ? (
              // Une section : à sa hauteur, elle rétrécit au besoin et défile en elle-même.
              <Tree key={index} {...treeProps} aria-label={group.title ?? m.mainNavigation} data-sidebar-section="" className="min-h-0 shrink overflow-auto px-1.5 outline-none [scrollbar-width:thin]">
                {group.nodes}
              </Tree>
            ) : (
              // Entrées hors section : en place ; elles ne défilent elles-mêmes qu'au-delà de la moitié du menu.
              <Tree key={index} {...treeProps} aria-label={m.mainNavigation} data-sidebar-fixed="" className="max-h-[50%] shrink-0 overflow-auto px-1.5 outline-none">
                {group.nodes}
              </Tree>
            ),
          )}
        </div>
        {/* Pied (D-232) : entrées fixes, espace de travail, compte ; un seul trait au-dessus. */}
        <div className="flex flex-col gap-0.5 border-t border-line px-1.5 py-2">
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

/* ---------- Lignes ---------- */
const rowBase = cx(
  // socle-nav-item : barre de l'entrée active si le thème le demande (navIndicator « bar », D-337).
  "socle-nav-item group relative flex cursor-default items-center rounded-md text-fg outline-none select-none",
  "data-hovered:bg-hover data-hovered:text-fg",
  // Sélection : fond fixe au survol (D-039).
  "data-selected:bg-selected data-selected:text-fg data-selected:data-hovered:bg-selected",
  // Texte de l'entrée active : --side-selected-fg (D-337), repris par tout ce qui est en --fg dans la ligne.
  "data-selected:[--fg:var(--side-selected-fg)]",
  // Écart entre deux lignes (D-395) : 2 px transparents en haut et en bas, dans la hauteur de la ligne ;
  // le fond s'arrête au bord intérieur. Deux fonds voisins (survol, sélection) restent séparés de 4 px.
  "border-y-2 border-transparent bg-clip-padding",
  // Anneau de focus posé sur le bord du fond, dans la ligne : il ne touche jamais la ligne voisine (D-395).
  // Pas `focusRing` suivi d'un décalage : son `-outline-offset-1` l'emporterait.
  "outline-focus data-focus-visible:outline-1 data-focus-visible:outline-solid data-focus-visible:-outline-offset-4",
);

/**
 * Trait et coude qui relient un enfant à son parent (D-042).
 * `depth` et `last` arrivent en props : React Aria rend `TreeItemContent` depuis sa collection, hors du
 * `Depth.Provider` posé par `withDepth`. Seule la ligne (`Item`, `TwoLine`) lit le contexte, au bon endroit (D-420).
 */
function Connector({ depth, last }: { depth: number; last: boolean }) {
  // Le trait couvre aussi l'écart transparent des lignes (D-395) : il reste continu d'un enfant à l'autre.
  if (depth === 0) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute -top-0.5 left-4 h-[calc(100%+4px)] w-3">
      {last ? (
        <span className="absolute top-0 left-0 h-1/2 w-2 rounded-bl-[8px] border-b border-l border-tree-line" />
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

/** Visibles aussi tant que leur menu est ouvert : il reste ancré à son bouton (appui long, Maj+F10). */
function Actions({ actions }: { actions: SidebarAction[] }) {
  const shown = actions.slice(0, 2);
  // Le dernier menu (en général « … ») s'ouvre aussi au clic droit, à l'appui long et à Maj+F10.
  const rowMenu = shown.map((a) => Boolean(a.menu)).lastIndexOf(true);
  const render = (a: SidebarAction) =>
    a.menu ? (
      <DropdownMenu key={a.label} label={a.label} placement="bottom end" trigger={<SmallAction action={a} rowMenu={shown.indexOf(a) === rowMenu} />}>
        {a.menu}
      </DropdownMenu>
    ) : (
      <SmallAction key={a.label} action={a} />
    );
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
}

/** Action imbriquée : 22 px, rayon 4 px (D-040, D-053). `shortcut` : raccourci que Socle gère lui-même (F2, D-489). */
function SmallAction({ action, rowMenu, shortcut }: { action: SidebarAction; rowMenu?: boolean; shortcut?: string }) {
  return (
    <Tooltip content={action.label} {...(shortcut ? { shortcut } : {})}>
      <Button
        aria-label={action.label}
        {...(rowMenu ? { "data-row-menu": "" } : {})}
        {...(action.onPress ? { onPress: action.onPress } : {})}
        className={cx(buttonReset, "inline-grid size-[22px] place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg", focusRing)}
      >
        <span className="inline-grid size-3.5 place-items-center [&>svg]:size-3.5">{action.icon}</span>
      </Button>
    </Tooltip>
  );
}

const INDICATORS = {
  external: { icon: <ExternalArrow size={14} />, label: "opensInBrowser" },
  locked: { icon: <Lock size={14} />, label: "readOnly" },
  // Point gris qui pulse (D-395) : le vert se lisait comme « terminé ». Fixe si le système réduit les animations.
  activity: { icon: <span data-activity="" className="size-2 rounded-full bg-side-fg-3 animate-pulse motion-reduce:animate-none" />, label: "activity" },
} as const;

/* ---------- Sidebar.Item ---------- */
/**
 * Contenu d'une ligne, mémorisé (D-479) : React Aria rend à nouveau toutes les lignes quand la sélection change ;
 * une ligne dont les propriétés ne changent pas garde alors son icône, son libellé, ses info-bulles et ses actions.
 */
const ItemBody = memo(function ItemBody({ depth, last, hue, icon, label, hasKids, isExpanded, indicator, count, actions }: {
  depth: number;
  last: boolean;
  hue: SidebarItemProps["hue"];
  icon: ReactNode;
  label: string;
  hasKids: boolean;
  isExpanded: boolean;
  indicator: SidebarItemProps["indicator"];
  count: SidebarItemProps["count"];
  actions: SidebarItemProps["actions"];
}) {
  const m = useMessages();
  const ind = indicator ? { icon: INDICATORS[indicator].icon, label: m[INDICATORS[indicator].label] } : null;
  return (
    <>
      <Connector depth={depth} last={last} />
      {depth === 0 && <span {...hueStyle(hue)} className={cx("mr-2 inline-grid w-4 shrink-0 place-items-center", hue && "socle-hue")}>{icon}</span>}
      <OverflowTooltip text={label} beside />
      {hasKids && (
        <Button slot="chevron" aria-label={isExpanded ? m.collapseItem(label) : m.expandItem(label)} className={cx(buttonReset, "ml-1 inline-grid size-4 place-items-center rounded-sm text-fg-3 data-hovered:bg-selected")}>
          <ChevronRight size={12} className={cx("shrink-0", isExpanded && "rotate-90")} />
        </Button>
      )}
      <span className="flex-1" />
      {ind && (
        <HintTooltip label={ind.label} frameClass="mx-1 inline-grid place-items-center text-fg-3 group-data-selected:text-fg-2">
          {ind.icon}
        </HintTooltip>
      )}
      {count !== undefined && !ind && (
        <span className={cx("px-1 text-sm text-fg-3 tabular-nums group-data-selected:text-fg-2", Boolean(actions?.length) && "group-data-focus-visible:hidden group-data-hovered:hidden group-data-menu-open:hidden")}>
          {count > 99 ? "99+" : count}
        </span>
      )}
      {actions?.length ? <Actions actions={actions} /> : null}
    </>
  );
});

function Item({ id, icon, hue, label, count, indicator, actions, children }: SidebarItemProps) {
  const { depth, last } = useContext(Depth);
  const hidden = useContext(HiddenNavIds);
  const currentRef = useCurrentPageRef(id);
  if (hidden.has(id)) return null;
  const hasKids = Boolean(children);
  return (
    <TreeItem ref={currentRef} id={id} textValue={label} className={cx(rowBase, "h-(--row-h)", depth > 0 ? "pl-8" : "pl-2", "pr-1")}>
      <TreeItemContent>
        {({ isExpanded }) => (
          <ItemBody depth={depth} last={last} hue={hue} icon={icon} label={label} hasKids={hasKids} isExpanded={isExpanded} indicator={indicator} count={count} actions={actions} />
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
  const rename = onRename ? { icon: <Pencil />, label: m.renameItem(title), onPress: () => setRenaming(true) } : null;
  // Deux boutons au plus : « Renommer » compte parmi eux, avant les actions rapides (D-053, D-381, D-489).
  const quick = quickActions?.slice(0, (actions ? 1 : 2) - (rename ? 1 : 0)) ?? [];
  const hasButtons = Boolean(actions || rename || quick.length);
  // Icône d'état en tête (D-628), seulement en ligne compacte.
  const lead = compact && state ? <StateIcon state={state} /> : null;
  return (
      <>
        <Connector depth={depth} last={last} />
        {lead}
        <span className="flex min-w-0 flex-1 flex-col">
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
    <span role="img" aria-label={label} data-state={state} className={cx("mr-2 inline-grid size-4 shrink-0 place-items-center [--spinner-fg:var(--running)]", tone)}>
      {glyph}
    </span>
  );
}

function TwoLine({ id, title, subtitle, meta, status, unread, indicator, actions, quickActions, onRename, renameMaxLength, compact, state, children }: SidebarTreeItemProps) {
  const m = useMessages();
  const { depth, last } = useContext(Depth);
  const ctx = useSidebar();
  const currentRef = useCurrentPageRef(id);
  const kids = Children.toArray(children).filter(isValidElement) as ReactElement<SidebarTreeItemProps>[];
  const unreadKids = kids.filter((k) => k.props.unread).length;
  const showSummary = kids.length > 0 && !ctx.isExpanded(id);
  // Renommage sur place (D-489) : F2 sur la ligne ou le bouton « Renommer ».
  const [renaming, setRenaming] = useState(false);
  // Ligne à qui rendre le focus après Entrée ou Échap ; lue dans le DOM au moment de fermer le champ.
  const focusBack = useRef<HTMLElement | null>(null);
  const editorRef = useRef<HTMLSpanElement>(null);
  const canRename = Boolean(onRename);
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
    <TreeItem ref={rowRef} id={id} textValue={title} className={cx(rowBase, compact ? "h-(--row-h)" : "box-border min-h-(--row2-h) py-1", depth > 0 ? "pl-8" : "pl-2", "pr-2")}>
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
      <TreeItem id={`${id}::summary`} textValue={label} className={cx(rowBase, "h-6 pl-8 text-sm text-fg-3")}>
        <TreeItemContent>
          <Connector depth={depth + 1} last />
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
function Section({ id, title, limit = 5, actions, avatar, count, countLabel, indicator, children }: SidebarSectionProps) {
  const m = useMessages();
  const ctx = useSidebar();
  const list = Children.toArray(children).filter(isValidElement);
  // L'élément sélectionné reste toujours visible (D-045).
  const all = ctx.showAll(id) || list.slice(limit).some((c) => ctx.containsSelected(c));
  const shown = all ? list : list.slice(0, limit);
  const rest = list.length - limit;
  const countText = count === undefined ? null : count > 99 ? "99+" : String(count);
  return (
    <TreeItem
      id={id}
      textValue={title}
      data-entity={avatar ? "" : undefined}
      className={cx(
        "group flex cursor-default items-center rounded-md px-2 outline-none",
        // Hauteur et écart d'une ligne d'élément (D-368, D-395) : bordures transparentes de 2 px, fond rogné dedans.
        avatar ? "mt-1 h-(--row-h) gap-2 border-y-2 border-transparent bg-clip-padding text-fg data-hovered:bg-hover" : "mt-2.5 h-7 text-sm text-fg-3 data-hovered:text-fg-2",
        focusRing,
      )}
    >
      <TreeItemContent>
        {({ isExpanded }) => (
          <>
            {avatar ? (
              // L'avatar de la sidebar a le fond `--selected` (D-169), comme celui du compte.
              <span aria-hidden className="contents [--avatar-bg:var(--selected)]">
                {cloneElement(avatar, { size: "sm" })}
              </span>
            ) : null}
            <span className={cx("flex min-w-0 items-center gap-1", avatar && "font-medium")}>
              {avatar ? <OverflowTooltip text={title} beside /> : title}
              {/* Une section d'entité vide n'a rien à replier : pas de chevron (D-693). */}
              {avatar && list.length === 0 ? null : <ChevronDown size={12} className={cx("shrink-0 text-fg-3", !isExpanded && "-rotate-90")} />}
            </span>
            {avatar || actions?.length ? <span className="flex-1" /> : null}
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
                  "px-1 text-sm text-fg-3 tabular-nums",
                  Boolean(actions?.length) && "group-data-focus-visible:hidden group-data-hovered:hidden group-data-menu-open:hidden",
                )}
              >
                {countText}
              </HintTooltip>
            ) : null}
            {actions?.length ? <Actions actions={actions} /> : null}
          </>
        )}
      </TreeItemContent>
      {withDepth(shown, 0)}
      {rest > 0 && !list.slice(limit).some((c) => ctx.containsSelected(c)) && (
        <TreeItem id={`${id}::more`} textValue={ctx.showAll(id) ? m.showLess : m.showMoreCount(rest)} className={cx(rowBase, "h-7 px-2 text-sm text-fg-3")}>
          <TreeItemContent>{ctx.showAll(id) ? m.showLess : m.showMoreCount(rest)}</TreeItemContent>
        </TreeItem>
      )}
    </TreeItem>
  );
}
(Section as unknown as Record<symbol, boolean>)[SECTION_MARK] = true;

/* ---------- Sidebar.Account ---------- */
function Account({ name, detail, avatar, onSettings, menu }: SidebarAccountProps) {
  const m = useMessages();
  const who = (
    <>
      {avatar ? (
        <span className="inline-grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-selected text-xs font-semibold text-fg">{avatar}</span>
      ) : (
        <span aria-hidden className="contents [--avatar-bg:var(--selected)]">
          <Avatar name={name} size="sm" />
        </span>
      )}
      <span className="min-w-0 truncate text-fg">{name}</span>
      {detail && <span className="shrink-0 text-sm text-fg-3">· {detail}</span>}
    </>
  );
  return (
    <div className="flex items-center gap-1">
      {menu ? (
        <DropdownMenu
          label={m.account}
          placement="top start"
          trigger={
            <Button className={cx(buttonReset, "flex h-(--row-h) min-w-0 flex-1 cursor-default items-center gap-1 rounded-md px-1 text-left data-hovered:bg-hover", focusRing)}>
              {who}
              <ChevronsUpDown size={12} className="shrink-0 text-fg-3" />
            </Button>
          }
        >
          {menu}
        </DropdownMenu>
      ) : (
        <span className="flex h-(--row-h) min-w-0 flex-1 items-center gap-1 px-1">{who}</span>
      )}
      {/* Case de 24 px : la roue tombe sur la colonne de droite du pied dans les deux densités (bouton de 24 ou 28 px) (D-394). */}
      <span className="flex w-6 shrink-0 justify-center">
        <IconButton icon={<Settings />} label={m.settings} shortcut="Mod+," onPress={onSettings} tooltipPlacement="top" />
      </span>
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
  const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0];
  if (!current) return null;
  // Une icône de dossier, dans une case de 24 px comme l'avatar du compte : les trois lignes du pied s'alignent
  // (entrée fixe : icône, espace : icône, compte : avatar). Jamais d'avatar pour l'espace (D-369, D-379).
  const who = (
    <>
      <span aria-hidden className="inline-grid size-6 shrink-0 place-items-center text-fg-2 [&>svg]:size-4">
        {icon ?? <Folder />}
      </span>
      <OverflowTooltip text={current.name} />
    </>
  );
  // Un seul espace et aucune action : simple étiquette (comme le compte, D-046).
  if (workspaces.length < 2 && !actions) {
    return (
      <span className="flex h-(--row-h) min-w-0 items-center gap-1 px-1 text-fg">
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
            "flex h-(--row-h) w-full min-w-0 cursor-default items-center gap-1 rounded-md px-1 text-left text-fg data-disabled:opacity-40 data-hovered:bg-hover data-pressed:bg-hover",
            focusRing,
          )}
        >
          {who}
          <span className="flex-1" />
          {/* Case de 16 px : le chevron tombe sur la colonne de droite du pied, celle du point « En cours » et de la roue
              des réglages (D-394). */}
          <span aria-hidden className="inline-grid w-4 shrink-0 place-items-center text-fg-3">
            <ChevronsUpDown size={12} />
          </span>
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
Sidebar.Account = Account;
Sidebar.Workspace = Workspace;

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Sidebar.displayName = "Sidebar";
Object.assign(Sidebar.Item, { displayName: "Sidebar.Item" });
Object.assign(Sidebar.TreeItem, { displayName: "Sidebar.TreeItem" });
Object.assign(Section, { displayName: "Sidebar.Section" });
Object.assign(Account, { displayName: "Sidebar.Account" });
Object.assign(Workspace, { displayName: "Sidebar.Workspace" });
