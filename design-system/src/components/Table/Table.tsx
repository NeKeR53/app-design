/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Table.spec.md. Décisions : D-062 à D-067, D-084 à D-087, D-270 à D-276, D-439, D-440, D-500, D-506.
 */
import { RowActions as LazyRowActions } from "../../lib/rowActivity";
import { memo, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import type { Key, Selection, SortDescriptor } from "react-aria-components";
import { Cell, Column, ColumnResizer, ResizableTableContainer, Row, Table as RACTable, TableBody, TableHeader } from "react-aria-components/Table";
import { TableLayout, Virtualizer } from "react-aria-components/Virtualizer";
import { Button } from "react-aria-components/Button";
import { Checkbox } from "react-aria-components/Checkbox";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing, insetFocusRing } from "../../lib/cx";
import { ErrorBanner, highlight, LoadError, NoResults, ReloadBar, type ResultsStateProps } from "../../lib/results";
import { ArrowDown, ArrowUp, Check, ChevronDown, ChevronRight, Minus } from "../../icons";
import { Spinner } from "../Spinner/Spinner";
import { DropdownMenu, useRowMenu } from "../DropdownMenu/DropdownMenu";
import { Tooltip } from "../Tooltip/Tooltip";
import { InGridContext } from "../Badge/Badge";
import { Skeleton as Bar, SkeletonGroup } from "../Skeleton/Skeleton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import { Toggle } from "../Toggle/Toggle";
import { Button as SocleButton } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";

export interface TableColumn {
  id: string;
  label: string;
  /** `end` pour les nombres : alignés à droite, chiffres de largeur égale. */
  align?: "start" | "end";
  /** Largeur par défaut en px ; la première colonne prend la place restante. Sous 80 px, elle est aussi la largeur minimale (D-274). */
  width?: number;
  /**
   * La colonne partage la place restante avec les autres colonnes `grow` ; sa `width` devient sa largeur minimale.
   * Dès qu'une colonne grandit, la première colonne prend sa `width` (240 px par défaut) au lieu de la place restante (D-477).
   */
  grow?: boolean;
  sortable?: boolean;
  /** Colonne toujours affichée : `hiddenColumns` ne la masque pas. La première colonne l'est toujours. */
  required?: boolean;
  /**
   * Ordre de masquage quand le tableau manque de place (D-660) : les colonnes à la plus grande priorité se masquent
   * d'abord, jusqu'à ce que les autres tiennent dans sa largeur. Sans priorité, la colonne ne se masque jamais ainsi ;
   * la première et les colonnes `pinned` non plus.
   */
  priority?: number;
  /**
   * `end` : colonne collée au bord droit quand le tableau défile en largeur, jamais masquée par manque de place
   * (D-660). Pour la colonne d'une action toujours visible (`cellAction`, D-657).
   */
  pinned?: "end";
}

export interface TableRowAction {
  icon: ReactNode;
  label: string;
  onPress?: () => void;
  /** Si fourni, l'action ouvre ce menu ; le clic droit sur la ligne l'ouvre aussi (D-066). */
  menu?: ReactNode;
}

/** Proposition sous une ligne (D-808). */
export interface TableRowNotice {
  /** Qui propose : un `Avatar` ou une icône, 20 px au plus. */
  icon?: ReactNode;
  /** Une phrase courte ; ce qui compte peut être en gras. */
  text: ReactNode;
  /** Une ou deux actions à texte ; la dernière `primary` est celle qui est attendue. */
  actions?: ReadonlyArray<TableRowNoticeAction>;
}
export interface TableRowNoticeAction {
  /** Verbe court : « Corriger », « Laisser ». */
  label: string;
  primary?: boolean;
  /** Une promesse : le bouton montre son attente jusqu'à la réponse. */
  onPress: () => void | Promise<unknown>;
}

/** Menu d'une case : la case entière devient le bouton qui l'ouvre (D-439). */
export interface TableCellMenu {
  /** Nom accessible du menu : « Actions pour api-1 dans Production ». */
  label: string;
  /** Titre en tête du menu : l'objet visé (D-327). */
  title?: string;
  /** `DropdownMenu.Item`, `DropdownMenu.Section`, `DropdownMenu.Separator`. */
  items: ReactNode;
}

/**
 * Interrupteur d'une case (D-631) : un oui / non qui s'applique tout de suite (activer un élément de la liste).
 * `onChange` peut rendre une promesse : tant qu'elle court, la case montre la nouvelle valeur ; si elle rejette, la
 * case revient à `isSelected` (l'app signale l'échec).
 */
export interface TableCellSwitch {
  /** Nom accessible de l'interrupteur : « Activer pptx-maison ». */
  label: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void | Promise<unknown>;
  isDisabled?: boolean;
}

/**
 * Action d'une case (D-657) : un bouton secondaire `sm` à libellé, toujours visible, pour l'action principale de la
 * ligne qui dépend de son état (Installer, Mettre à jour, Ouvrir). `onPress` peut rendre une promesse : le bouton
 * montre son attente jusqu'à la réponse.
 */
export interface TableCellAction {
  /** Libellé visible, un verbe court : « Installer ». */
  label: string;
  onPress: () => void | Promise<unknown>;
  /** Inactif avec une raison, donnée en info-bulle et au lecteur d'écran. */
  disabledReason?: string;
  /** Nom accessible ; défaut : le libellé puis le titre de la ligne (« Installer Jenkins »). */
  accessibleLabel?: string;
}

/**
 * Bouton-icône d'une case (D-667) : une action de la ligne qui dépend de son état, sans libellé visible (Installer,
 * Relancer, Désinstaller). `label` est son nom accessible et son info-bulle. `onPress` peut rendre une promesse : le
 * bouton montre son attente jusqu'à la réponse.
 */
export interface TableCellIconAction {
  icon: ReactNode;
  /** Nom accessible et info-bulle, un verbe court : « Installer Jenkins ». */
  label: string;
  onPress: () => void | Promise<unknown>;
  /** Inactif avec une raison, donnée en info-bulle et au lecteur d'écran. */
  disabledReason?: string;
}

/** Ton d'une case en écart (D-440) : jamais pour une case saine. */
export type TableCellTone = "warning" | "danger";

/** Tri à deux états (défaut) ou à trois états : croissant, décroissant, puis ordre d'origine (`null`). */
export type TableSortProps =
  | { allowsUnsort?: false; onSortChange?: (d: SortDescriptor) => void }
  | { allowsUnsort: true; onSortChange?: (d: SortDescriptor | null) => void };

export type TableProps<T extends { id: string }> = TableBaseProps<T> & TableSortProps;

export interface TableBaseProps<T extends { id: string }> extends ResultsStateProps {
  /** Nom accessible du tableau. */
  label: string;
  columns: TableColumn[];
  /**
   * Largeur du tableau (D-530). `fill` (défaut) : il prend toute la largeur, la première colonne (ou les colonnes
   * `grow`) occupe la place restante. `content` : chaque colonne garde sa largeur, première comprise (réglable
   * comme les autres) ; les colonnes restent collées au nom et la place libre est à droite. Pour les tableaux à
   * colonnes étroites et répétées (un environnement, un mois par colonne).
   */
  width?: "fill" | "content";
  rows: T[];
  /** Contenu d'une cellule. Défaut : la valeur texte de `row[columnId]`. */
  renderCell?: (row: T, columnId: string) => ReactNode;
  /** Icône facultative de la colonne principale. */
  rowIcon?: (row: T) => ReactNode;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  sortDescriptor?: SortDescriptor;
  /** Colonnes masquées, par `id` ; une colonne `required` et la première restent affichées. */
  hiddenColumns?: Iterable<string>;
  /** Ouverture d'une ligne (double-clic ou Entrée), dans une vue fermable (D-021). */
  onAction?: (id: string) => void;
  /**
   * Deux actions au plus, toujours visibles à droite de la ligne (D-806). Hors de la ligne active, seul leur dessin est
   * là : les boutons, les info-bulles et les menus se montent au survol, au focus et à la sélection.
   */
  rowActions?: (row: T) => TableRowAction[];
  /**
   * En-têtes de colonnes. `hidden` : pour une liste simple, où chaque valeur se comprend seule (un nom, un état, un
   * montant) (D-806). Ils restent dans la page pour le lecteur d'écran et reviennent quand le clavier y monte (↑ depuis
   * la première ligne), avec leur tri. Défaut : `visible`.
   */
  headers?: "visible" | "hidden";
  /**
   * Proposition posée sous une ligne (D-808) : une ligne de fond léger, un texte court et une ou deux actions à texte.
   * Pour ce qu'un agent ou un contrôle propose sur cette ligne (« Le total ne suit pas les lignes. Corriger »).
   * `undefined` : rien.
   */
  rowNotice?: (row: T) => TableRowNotice | undefined;
  /**
   * Matrice d'objets (une case = un objet) : menu propre à une case. La case entière devient un bouton
   * qui ouvre ce menu sous elle ; `undefined` laisse la case simple (D-439).
   */
  cellMenu?: (row: T, columnId: string) => TableCellMenu | undefined;
  /**
   * Interrupteur dans une case (D-631), pas dans la colonne principale : un clic ou Espace le bascule sans
   * sélectionner la ligne ; `undefined` laisse la case simple.
   */
  cellSwitch?: (row: T, columnId: string) => TableCellSwitch | undefined;
  /**
   * Action d'une case (D-657), pas dans la colonne principale : un bouton secondaire `sm` à libellé, toujours
   * visible ; un clic, Entrée ou Espace le lancent sans sélectionner ni ouvrir la ligne. `undefined` laisse la case
   * simple.
   */
  cellAction?: (row: T, columnId: string) => TableCellAction | undefined;
  /**
   * Boutons-icônes d'une case (D-667), pas dans la colonne principale : deux au plus, côte à côte, toujours visibles ;
   * un clic, Entrée ou Espace les lancent sans sélectionner ni ouvrir la ligne. `undefined` ou `[]` laisse la case
   * vide.
   */
  cellIconActions?: (row: T, columnId: string) => TableCellIconAction[] | undefined;
  /**
   * Matrice d'objets : ton d'une case en écart (arrêté, autre version, en échec). Fond léger et trait de ce ton ;
   * la pastille et le mot de l'état restent dans la case. `undefined` : case sans fond (D-440).
   */
  cellTone?: (row: T, columnId: string) => TableCellTone | undefined;
  /** Identifiant de mémorisation des largeurs, du tri et des groupes repliés. Défaut : `label`. */
  storageId?: string;
  /** `compact` : lignes de 25 px, en-tête de 28 px (D-271). Défaut : `default` (`--list-row-h`, 42 px). */
  density?: "default" | "compact";
  /** Range les lignes sous des lignes de groupe repliables, dans l'ordre de première apparition (D-272). */
  groupBy?: (row: T) => string;
  /** Groupes repliés au premier affichage ; ensuite, l'état replié est mémorisé (D-272). */
  defaultCollapsedGroups?: string[];
  /**
   * Groupes repliés, contrôlés par l'app (D-554) : pour « Tout replier / Tout déplier » dans le bandeau de la page.
   * Avec `onCollapsedGroupsChange`, l'app garde l'état ; sans, le tableau le mémorise (D-272).
   */
  collapsedGroups?: string[];
  /** Appelé quand l'utilisateur replie ou déplie un groupe (D-554). */
  onCollapsedGroupsChange?: (groups: string[]) => void;
  /** Précision du nom, dans la colonne principale : sur la même ligne par défaut (D-646), dessous avec `below` (D-273). */
  rowDescription?: (row: T) => string | undefined;
  /**
   * Place de la précision (D-500, D-646) : `inline` (défaut), sur la même ligne, après le nom, en `--fg-3` : la
   * précision est coupée la première, texte complet en info-bulle, les lignes restent simples ; `below`, sous le nom,
   * lignes doubles (D-273).
   */
  rowDescriptionPlacement?: "below" | "inline";
  /**
   * Lignes enfants (D-506) : une ligne qui porte `children`, ou `hasChildren` avec `loadChildren`, se déplie sous
   * un chevron dans la colonne principale, avec 16 px de retrait par niveau. Le tableau devient un `treegrid` :
   * → déplie, ← replie ou remonte au parent.
   */
  expandedIds?: Iterable<string>;
  /** Lignes dépliées au premier affichage. */
  defaultExpandedIds?: Iterable<string>;
  onExpandedChange?: (ids: Set<string>) => void;
  /** Enfants chargés au premier dépliage d'une ligne `hasChildren` (D-506). */
  loadChildren?: (row: T) => Promise<T[]>;
}

/** Ligne qui peut porter des enfants (D-506). */
interface TreeRow {
  id: string;
  children?: readonly TreeRow[];
  hasChildren?: boolean;
}
/** Place d'une ligne dans l'arbre. */
interface TreeMeta {
  depth: number;
  parent: string | undefined;
  expandable: boolean;
  expanded: boolean;
  loading: boolean;
}

/** Ligne de groupe (D-272) : son id ne peut pas croiser celui d'une ligne de l'app. */
interface GroupItem {
  id: string;
  group: string;
  count: number;
}
const GROUP_PREFIX = "\u0000group:";
/** Ligne de proposition (D-808), placée juste après sa ligne. */
interface NoticeItem {
  id: string;
  noticeOf: string;
  notice: TableRowNotice;
}
const NOTICE_PREFIX = "\u0000notice:";
const isNotice = (item: object): item is NoticeItem => "noticeOf" in item && String((item as NoticeItem).id).startsWith(NOTICE_PREFIX);
/** Ligne ajoutée par le tableau (groupe, proposition) : elle ne se choisit pas et ne s'ouvre pas. */
const isOwnKey = (key: Key) => String(key).startsWith(GROUP_PREFIX) || String(key).startsWith(NOTICE_PREFIX);
const isGroup = (item: object): item is GroupItem => "group" in item && String((item as GroupItem).id).startsWith(GROUP_PREFIX);

const MIN_W = 80;
const MAX_W = 480;
/** Largeur minimale absolue d'une colonne étroite déclarée (D-274). */
const NARROW_W = 32;

const checkboxClass = cx(
  "group/cb grid size-4 cursor-default place-items-center rounded-sm border-[1.5px] border-fg-3 bg-surface text-accent-fg",
  "data-selected:border-accent data-selected:bg-accent data-indeterminate:border-accent data-indeterminate:bg-accent",
  focusRing,
);

function Box({ isSelected, isIndeterminate }: { isSelected: boolean; isIndeterminate: boolean }) {
  return isIndeterminate ? <Minus size={12} /> : isSelected ? <Check size={12} /> : null;
}

function TableView<T extends { id: string }>({
  label,
  columns: allColumns,
  rows,
  renderCell,
  rowIcon,
  selectionMode = "single",
  selectedKeys,
  onSelectionChange,
  sortDescriptor,
  onSortChange,
  allowsUnsort = false,
  hiddenColumns,
  onAction,
  rowActions,
  cellMenu,
  cellSwitch,
  cellAction,
  cellIconActions,
  cellTone,
  storageId,
  isLoading,
  hasError,
  onRetry,
  updatedAt,
  searchTerms,
  onClearSearch,
  density = "default",
  groupBy,
  defaultCollapsedGroups,
  collapsedGroups,
  onCollapsedGroupsChange,
  rowDescription,
  rowDescriptionPlacement = "inline",
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  loadChildren,
  width: tableWidth = "fill",
  headers = "visible",
  rowNotice,
}: TableProps<T>) {
  const m = useMessages();
  const content = tableWidth === "content";
  const key = storageId ?? label;
  // Colonnes masquées par l'app ou l'utilisateur ; la principale et les `required` restent (D-346).
  const hidden = new Set(hiddenColumns ?? []);
  const shown = allColumns.filter((c, i) => i === 0 || c.required || !hidden.has(c.id));
  // Largeur du tableau, lue par un ResizeObserver seulement si une colonne se masque ou se colle (D-660).
  const adaptive = shown.some((c, i) => i > 0 && (c.priority !== undefined || c.pinned === "end"));
  const [boxWidth, setBoxWidth] = useState<number | null>(null);
  // Largeurs mémorisées par tableau (D-067) ; un double-clic sur la poignée rend la largeur par défaut.
  const [widths, setWidths] = useStoredState<Record<string, number>>(`table:${key}:widths`, {});
  const [version, setVersion] = useState(0);
  // Manque de place (D-660) : les colonnes à la plus grande priorité se masquent d'abord. Largeur estimée de chaque
  // colonne : celle mémorisée, sinon sa largeur déclarée (la première, sa largeur minimale quand elle prend le reste).
  const growing = shown.some((c, i) => i > 0 && c.grow);
  const estimate = (c: TableColumn, i: number) =>
    widths[c.id] ??
    (i === 0
      ? growing || tableWidth === "content"
        ? (c.width ?? FIRST_W)
        : 160
      : c.grow && tableWidth !== "content"
        ? Math.max(NARROW_W, c.width ?? MIN_W)
        : (c.width ?? 140));
  const extra = (selectionMode === "multiple" ? 40 : 0) + (rowActions ? ACTIONS_W : 0);
  const autoHidden = new Set<string>();
  let needed = shown.reduce((sum, c, i) => sum + estimate(c, i), extra);
  if (boxWidth !== null) {
    const candidates = shown
      .map((c, i) => ({ c, i }))
      .filter(({ c, i }) => i > 0 && c.priority !== undefined && c.pinned !== "end")
      .sort((a, b) => b.c.priority! - a.c.priority! || b.i - a.i);
    for (const { c, i } of candidates) {
      if (needed <= boxWidth) break;
      autoHidden.add(c.id);
      needed -= estimate(c, i);
    }
  }
  const visible = shown.filter((c) => !autoHidden.has(c.id));
  // Colonnes `grow` toutes masquées (par la place, D-660, ou par l'utilisateur, D-346) : la dernière colonne affichée
  // prend leur rôle (D-670). La première garde sa largeur et sa poignée, et le tableau reste plein. Une colonne collée
  // à droite (`pinned`) ne grandit pas.
  const relay =
    !content && allColumns.some((c, i) => i > 0 && c.grow) && !visible.some((c, i) => i > 0 && c.grow)
      ? visible.slice(1).reverse().find((c) => c.pinned !== "end")
      : undefined;
  const columns = relay ? visible.map((c) => (c === relay ? { ...c, grow: true } : c)) : visible;
  // Des colonnes qui grandissent (D-477) : la première ne prend plus toute la place restante.
  const anyGrow = columns.some((c, i) => i > 0 && c.grow);
  // Le tableau défile encore en largeur : la colonne collée porte un trait à sa gauche (D-660).
  const overflowing = boxWidth !== null && needed > boxWidth;
  const pinClass = (c: TableColumn, head = false) =>
    c.pinned === "end" ? cx("sticky right-0 z-[1]", head ? "bg-field" : "bg-surface", overflowing && "border-l border-line") : undefined;
  // Tri mémorisé par tableau (D-007) ; l'app trie ses données (souvent par son API).
  const [storedSort, setStoredSort] = useStoredState<SortDescriptor | null>(`table:${key}:sort`, null);
  const sort = sortDescriptor ?? storedSort ?? undefined;
  const multiple = selectionMode === "multiple";
  const [checkedCount, setCheckedCount] = useState(0);
  const withActions = Boolean(rowActions);
  const compact = density === "compact";
  // Groupes repliés, mémorisés par tableau (D-272, D-007).
  const [storedCollapsed, setStoredCollapsed] = useStoredState<string[]>(`table:${key}:collapsed`, defaultCollapsedGroups ?? []);
  // Contrôlés par l'app si elle les fournit (D-554).
  const collapsed = collapsedGroups ?? storedCollapsed;
  const toggleGroup = (g: string) => {
    const next = collapsed.includes(g) ? collapsed.filter((x) => x !== g) : [...collapsed, g];
    if (collapsedGroups === undefined) setStoredCollapsed(next);
    onCollapsedGroupsChange?.(next);
  };
  const colCount = (multiple ? 1 : 0) + columns.length + (withActions ? 1 : 0);
  // Hauteurs (D-271, D-273) : ligne simple ou double, en-tête ; marge de case resserrée en compact.
  const doubleRows = Boolean(rowDescription) && rowDescriptionPlacement === "below";
  const rowH = doubleRows ? "h-[calc(var(--list-row-h)+12px)]" : "h-(--list-row-h)";
  // Sans en-têtes (D-806) : ils restent dans la page, sans hauteur, et reviennent tant que le focus est sur l'un d'eux.
  const simple = headers === "hidden";
  const [headFocused, setHeadFocused] = useState(false);
  const bare = simple && !headFocused;
  const headH = bare ? "h-0 border-b-0 py-0" : cx(compact ? "h-7" : "h-(--row-h)", "border-b");
  // En compact, l'interligne serré garde la ligne à 25 px même avec une pastille de 24 px.
  const padX = compact ? "px-2 py-0 leading-tight [&>*]:align-top" : simple ? "px-[7px]" : "px-2.5";
  // Liste sans en-têtes : la marge de la page à gauche, et le nom un peu plus gras que le reste.
  const firstCell = simple ? "ps-5 [font-weight:570]" : undefined;

  // Clic droit, appui long sur tactile, Maj+F10 ou touche Menu : le menu « … » de la ligne (D-066, D-007).
  const { rowMenuProps, onKey: onRowMenuKey } = useRowMenu();

  const terms = searchTerms?.filter(Boolean) ?? [];
  // Titre de la ligne, pour nommer ses actions : texte de la colonne principale (la première).
  const rowTitle = (row: T) => {
    const first = columns[0];
    if (!first) return undefined;
    const raw = renderCell ? renderCell(row, first.id) : (row as Record<string, unknown>)[first.id];
    return typeof raw === "string" || typeof raw === "number" ? String(raw) : undefined;
  };
  const firstLoad = isLoading && rows.length === 0;
  // React Aria ne pose `aria-expanded` que dans un arbre : on le pose sur chaque ligne de groupe,
  // à chaque changement des lignes (React Aria les monte dans un second temps).
  const boxRef = useRef<HTMLDivElement>(null);
  const grouped = Boolean(groupBy);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || !grouped) return;
    const sync = () =>
      box.querySelectorAll<HTMLElement>("[data-group]").forEach((el) => {
        const v = String(!el.hasAttribute("data-collapsed"));
        if (el.getAttribute("aria-expanded") !== v) el.setAttribute("aria-expanded", v);
      });
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-collapsed"] });
    return () => obs.disconnect();
  }, [grouped]);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || !adaptive) return;
    const obs = new ResizeObserver(([entry]) => {
      const w = Math.floor(entry?.contentRect.width ?? 0);
      setBoxWidth((old) => (old === w ? old : w));
    });
    obs.observe(box);
    return () => obs.disconnect();
  }, [adaptive]);
  // Lignes enfants (D-506) : arbre aplati selon les lignes dépliées.
  const [innerExpanded, setInnerExpanded] = useState(() => new Set(defaultExpandedIds ?? []));
  const expanded = expandedIds ? new Set(expandedIds) : innerExpanded;
  const [loadedKids, setLoadedKids] = useState(() => new Map<string, T[]>());
  const [loadingKids, setLoadingKids] = useState(() => new Set<string>());
  const tree = new Map<string, TreeMeta>();
  const withKids = (list: Array<T | GroupItem>): Array<T | GroupItem> => {
    const out: Array<T | GroupItem> = [];
    const walk = (row: T, depth: number, parent: string | undefined) => {
      const kids = ((row as TreeRow).children as T[] | undefined) ?? loadedKids.get(row.id);
      const expandable = Boolean(kids?.length) || (Boolean((row as TreeRow).hasChildren) && !kids);
      const isOpen = expandable && expanded.has(row.id);
      tree.set(row.id, { depth, parent, expandable, expanded: isOpen, loading: loadingKids.has(row.id) });
      out.push(row);
      if (isOpen && kids) for (const k of kids) walk(k, depth + 1, row.id);
    };
    for (const it of list) {
      if (isGroup(it)) out.push(it);
      else walk(it, 0, undefined);
    }
    return out;
  };
  const appItems: Array<T | GroupItem> = withKids(groupBy ? groupRows(rows, groupBy, collapsed) : rows);
  const items: Array<T | GroupItem | NoticeItem> = rowNotice
    ? appItems.flatMap((it) => {
        const notice = isGroup(it) ? undefined : rowNotice(it);
        return notice ? [it, { id: NOTICE_PREFIX + it.id, noticeOf: it.id, notice }] : [it];
      })
    : appItems;
  const isTree = [...tree.values()].some((t) => t.expandable || t.depth > 0);
  const setExpanded = (next: Set<string>) => {
    if (!expandedIds) setInnerExpanded(next);
    onExpandedChange?.(next);
  };
  const toggleRow = (row: T, open: boolean) => {
    if (expanded.has(row.id) === open) return;
    const next = new Set(expanded);
    if (!open) {
      next.delete(row.id);
      setExpanded(next);
      return;
    }
    next.add(row.id);
    setExpanded(next);
    const t = row as TreeRow;
    if (t.children || !t.hasChildren || !loadChildren || loadedKids.has(row.id)) return;
    setLoadingKids((set) => new Set(set).add(row.id));
    loadChildren(row)
      .then((kids) => setLoadedKids((map) => new Map(map).set(row.id, kids)))
      .catch(() => {
        const back = new Set(next);
        back.delete(row.id);
        setExpanded(back);
      })
      .finally(() =>
        setLoadingKids((set) => {
          const n = new Set(set);
          n.delete(row.id);
          return n;
        }),
      );
  };
  const rowById = new Map<string, T>();
  for (const it of appItems) if (!isGroup(it)) rowById.set(it.id, it);
  // React Aria ne pose ni `aria-level` ni `aria-expanded` sur les lignes d'un tableau : on les pose, et le rôle
  // `treegrid`, à chaque changement des lignes (D-506).
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || !isTree) return;
    const sync = () => {
      box.querySelector('[role="grid"]')?.setAttribute("role", "treegrid");
      box.querySelectorAll<HTMLElement>("[data-tree-level]").forEach((el) => {
        if (el.getAttribute("aria-level") !== el.dataset.treeLevel) el.setAttribute("aria-level", el.dataset.treeLevel ?? "1");
        const exp = el.dataset.treeExpanded;
        if (exp === undefined) el.removeAttribute("aria-expanded");
        else if (el.getAttribute("aria-expanded") !== exp) el.setAttribute("aria-expanded", exp);
      });
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-tree-level", "data-tree-expanded", "role"] });
    return () => obs.disconnect();
  }, [isTree]);
  // Au-delà de VIRTUAL_FROM lignes, seules les lignes visibles existent dans la page (D-474) : React Aria les place
  // en cases positionnées. En dessous, le tableau reste un <table> natif, inchangé.
  const virtual = items.length > VIRTUAL_FROM;
  const [rowPx, setRowPx] = useState({ row: 42, head: 28 });
  useLayoutEffect(() => {
    if (!virtual || !boxRef.current) return;
    const style = getComputedStyle(boxRef.current);
    const row = Number.parseFloat(style.getPropertyValue("--list-row-h"));
    const head = Number.parseFloat(style.getPropertyValue("--row-h"));
    if (row > 0 && head > 0) setRowPx((old) => (old.row === row && old.head === head ? old : { row, head }));
  }, [virtual, compact]);
  // Case virtuelle : centrée à la verticale comme une case de <table>, sans la largeur nulle du mode natif.
  const vCell = virtual ? "flex items-center" : "max-w-0";
  const ownKeys = groupBy || rowNotice ? items.filter((it) => isOwnKey(it.id)).map((it) => it.id) : [];

  // Espace replie aussi la ligne de groupe ; Entrée passe par `onAction` de la ligne (D-272).
  const onKeyDown = (e: KeyboardEvent) => {
    if (onRowMenuKey(e)) return;
    // Arbre (D-506) : sur la ligne, → déplie puis entre dans les cases ; ← replie, puis remonte au parent.
    const target = e.target as HTMLElement;
    if (isTree && (e.key === "ArrowRight" || e.key === "ArrowLeft") && target.getAttribute("role") === "row") {
      const id = target.dataset.treeId;
      const row = id === undefined ? undefined : rowById.get(id);
      const meta = id === undefined ? undefined : tree.get(id);
      if (!row || !meta) return;
      const rtl = getComputedStyle(target).direction === "rtl";
      const forward = (e.key === "ArrowRight") !== rtl;
      if (forward && meta.expandable && !meta.expanded) toggleRow(row, true);
      else if (!forward && meta.expanded) toggleRow(row, false);
      else if (!forward && meta.parent !== undefined) {
        const parentId = meta.parent;
        boxRef.current?.querySelectorAll<HTMLElement>("[data-tree-id]").forEach((el) => {
          if (el.dataset.treeId === parentId) el.focus();
        });
      } else return;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.key !== " " || !groupBy) return;
    const g = (e.target as HTMLElement).closest<HTMLElement>("[data-group]")?.dataset.group;
    if (g !== undefined) {
      e.preventDefault();
      e.stopPropagation();
      toggleGroup(g);
    }
  };
  const empty = !isLoading && !hasError && rows.length === 0 && terms.length > 0;

  return (
    <div
      ref={boxRef}
      // Repère du bloc du tableau (mesures des stories ; les Réglages ne l'accolent plus, D-671).
      data-edge-content=""
      className={cx("socle-box relative flex min-h-0 flex-1 flex-col font-sans text-md text-fg", compact && "[--icon-btn:24px] [--list-row-h:25px] [--row-h:25px]")}
      {...rowMenuProps}
      onKeyDownCapture={onKeyDown}
      {...(simple
        ? {
            onFocus: (e: FocusEvent<HTMLElement>) => setHeadFocused(e.target.closest('[role="columnheader"]') !== null),
            onBlur: (e: FocusEvent<HTMLElement>) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setHeadFocused(false);
            },
          }
        : {})}
    >
      <InGridContext.Provider value={true}>
      {isLoading && rows.length > 0 && <ReloadBar />}
      {hasError && rows.length > 0 && <ErrorBanner onRetry={onRetry} updatedAt={updatedAt} />}
      {hasError && rows.length === 0 ? (
        <LoadError onRetry={onRetry} />
      ) : (
        <ResizableTableContainer
          key={version}
          // Virtualisé dans une page qui défile elle-même : le tableau garde au plus la hauteur de la fenêtre et défile
          // seul, sinon toutes ses lignes seraient « visibles » et rendues (D-474).
          className={cx(
            "socle-focus-scroll relative min-h-0 flex-1 overflow-auto",
            // Barre de défilement sous l'en-tête fixe, jamais à côté (D-551) : la piste commence à sa hauteur.
            "[&::-webkit-scrollbar]:size-2.5 [&::-webkit-scrollbar-corner]:bg-transparent",
            "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-line-strong [&::-webkit-scrollbar-thumb]:bg-clip-padding",
            bare ? undefined : compact ? "[&::-webkit-scrollbar-track]:mt-7" : "[&::-webkit-scrollbar-track]:mt-(--row-h)",
            virtual && "max-h-dvh",
          )}
          onResizeEnd={(map) => {
            const next = { ...widths };
            // La première colonne se règle dès qu'elle a une largeur propre : `content`, ou colonnes `grow` (D-530).
            const resizable = new Set((content || anyGrow ? columns : columns.slice(1)).map((c) => c.id));
            map.forEach((v, k) => {
              if (typeof v === "number" && resizable.has(String(k))) next[String(k)] = Math.round(v);
            });
            setWidths(next);
          }}
        >
          <MaybeVirtual virtual={virtual} rowHeight={rowPx.row + (doubleRows ? 12 : 0)} headingHeight={bare ? 0 : compact ? 28 : rowPx.head}>
          <RACTable
            aria-label={label}
            aria-busy={isLoading || undefined}
            selectionMode={selectionMode}
            selectionBehavior="replace"
            {...(selectedKeys ? { selectedKeys } : {})}
            onSelectionChange={(keys: Selection) => {
              const set = keys === "all" ? new Set<Key>(rows.map((r) => r.id)) : keys;
              setCheckedCount(set.size);
              onSelectionChange?.(set);
            }}
            {...(sort ? { sortDescriptor: sort } : {})}
            onSortChange={(d: SortDescriptor) => {
              // Tri à trois états : un clic sur la colonne triée en décroissant rend l'ordre d'origine (D-347).
              const next = allowsUnsort && sort && sort.column === d.column && sort.direction === "descending" ? null : d;
              setStoredSort(next);
              (onSortChange as ((d: SortDescriptor | null) => void) | undefined)?.(next);
            }}
            {...(ownKeys.length ? { disabledKeys: ownKeys, disabledBehavior: "selection" as const } : {})}
            {...(onAction ? { onRowAction: (k: Key) => !isOwnKey(k) && onAction(String(k)) } : {})}
            className={cx(content ? "w-max" : "w-full", "border-separate border-spacing-0 outline-none", multiple && checkedCount > 1 && "socle-has-checked")}
          >
            {/* En-tête et lignes de groupe sur fond gris (`bg-field`) : on distingue d'un coup d'œil ce qui titre et ce qui est
                donnée, comme dans une grille de tableur (D-535). */}
            <TableHeader {...(bare ? { "data-headers": "hidden" } : {})} className={cx("socle-table-head sticky top-0 z-[2]", !bare && "bg-field")}>
              {multiple && (
                <Column width={40} minWidth={40} className={cx(headH, "border-line px-3 text-start", virtual && "flex items-center", virtual && !bare && "bg-field")}>
                  <Checkbox slot="selection" aria-label={m.selectAll} className={checkboxClass}>
                    {({ isSelected, isIndeterminate }) => <Box isSelected={isSelected} isIndeterminate={isIndeterminate} />}
                  </Checkbox>
                </Column>
              )}
              {columns.map((col, i) => (
                <Column
                  key={col.id}
                  id={col.id}
                  isRowHeader={i === 0}
                  allowsSorting={Boolean(col.sortable)}
                  {...(i === 0
                    ? anyGrow || content
                      ? { defaultWidth: widths[col.id] ?? col.width ?? FIRST_W, minWidth: 160 }
                      : { minWidth: 160 }
                    : col.grow && !content
                      ? { defaultWidth: widths[col.id] ?? "1fr", minWidth: Math.max(NARROW_W, col.width ?? MIN_W) }
                      : { defaultWidth: widths[col.id] ?? col.width ?? 140, minWidth: Math.max(NARROW_W, Math.min(MIN_W, col.width ?? MIN_W)), maxWidth: MAX_W })}
                  className={cx(
                    "group/col relative cursor-default border-line text-sm font-medium text-fg-2 outline-none data-hovered:text-fg",
                    // En-tête virtuel : le <thead> n'a plus de hauteur, chaque colonne porte le fond (D-474).
                    virtual && cx("flex items-center", !bare && "bg-field"),
                    headH,
                    padX,
                    i === 0 && simple && "ps-5",
                    col.align === "end" ? "text-end" : "text-start",
                    insetFocusRing,
                    pinClass(col, true),
                  )}
                >
                  {({ allowsSorting, sortDirection }) => (
                    <span className={cx("flex min-w-0 items-center gap-1", col.align === "end" && "justify-end", bare && "sr-only")}>
                      {/* Libellé coupé : libellé complet en info-bulle (D-275). */}
                      <OverflowTooltip text={col.label} />
                      {allowsSorting && <span className="inline-grid w-3 place-items-center">{sortDirection === "ascending" ? <ArrowUp size={12} /> : sortDirection === "descending" ? <ArrowDown size={12} /> : null}</span>}
                      {!simple && (i > 0 || content || anyGrow) && (
                        <span
                          className="absolute top-1.5 right-0 bottom-1.5"
                          onDoubleClick={() => {
                            const next = { ...widths };
                            delete next[col.id];
                            setWidths(next);
                            setVersion((v) => v + 1);
                          }}
                        >
                          <ColumnResizer
                            aria-label={m.columnWidth(col.label)}
                            className={cx("block h-full w-1.5 cursor-col-resize border-r border-line outline-none data-hovered:border-fg-3 data-resizing:border-accent", focusRing)}
                          />
                        </span>
                      )}
                    </span>
                  )}
                </Column>
              ))}
              {withActions && <Column width={ACTIONS_W} minWidth={ACTIONS_W} aria-label={m.rowActions} className={cx(headH, "border-line", virtual && "flex items-center", virtual && !bare && "bg-field")} />}
            </TableHeader>
            <TableBody
              items={firstLoad ? [] : items}
              // Les cellules se redessinent quand la recherche ou le rendu change, même avec les mêmes lignes (D-087).
              dependencies={[terms.join("\u0000"), columns.map((c) => c.id).join("\u0000"), overflowing, bare, renderCell, rowActions, cellMenu, cellSwitch, cellAction, cellIconActions, cellTone, [...expanded].join("\u0000"), [...loadingKids].join("\u0000"), loadedKids]}
              renderEmptyState={() =>
                firstLoad ? <Skeleton cols={columns.length} /> : empty ? <NoResults terms={terms} onClearSearch={onClearSearch} /> : null
              }
            >
              {(item) => {
                if (isGroup(item)) return <GroupRow item={item} virtual={virtual} colCount={colCount} isCollapsed={collapsed.includes(item.group)} onToggle={() => toggleGroup(item.group)} countLabel={m.groupCount} />;
                if (isNotice(item)) return <NoticeRow item={item} virtual={virtual} colCount={colCount} />;
                const row = item;
                const description = rowDescription?.(row);
                const meta = isTree ? tree.get(row.id) : undefined;
                return (
                <Row
                  id={row.id}
                  {...(meta
                    ? {
                        "data-tree-id": row.id,
                        "data-tree-level": String(meta.depth + 1),
                        ...(meta.expandable ? { "data-tree-expanded": String(meta.expanded) } : {}),
                        ...(meta.loading ? { "aria-busy": true } : {}),
                      }
                    : {})}
                  className={cx(
                    "group/row cursor-default outline-none",
                    // Ligne virtuelle : React Aria place les cases ; la ligne prend leur hauteur pour porter l'anneau de focus.
                    virtual && "relative h-full",
                    "data-hovered:[&>*]:bg-soft data-selected:[&>*]:bg-row-selected data-selected:data-hovered:[&>*]:bg-row-selected",
                    // La ligne choisie porte un trait d'accent à son début (D-801).
                    "data-selected:[&>*:first-child]:shadow-[inset_2px_0_0_var(--accent)] rtl:data-selected:[&>*:first-child]:shadow-[inset_-2px_0_0_var(--accent)]",
                    insetFocusRing,
                  )}
                >
                  {multiple && (
                    <Cell className={cx(rowH, "border-b border-line px-3", virtual && "flex items-center", insetFocusRing)}>
                      <Checkbox slot="selection" className={cx(checkboxClass, "invisible group-data-hovered/row:visible group-data-focus-visible/row:visible data-selected:visible [.socle-has-checked_&]:visible pointer-coarse:visible")}>
                        {({ isSelected, isIndeterminate }) => <Box isSelected={isSelected} isIndeterminate={isIndeterminate} />}
                      </Checkbox>
                    </Cell>
                  )}
                  {columns.map((col, i) => {
                    const raw = renderCell ? renderCell(row, col.id) : (row as Record<string, unknown>)[col.id];
                    const isEmpty = raw === undefined || raw === null || raw === "";
                    // Texte coupé : texte complet dans l'info-bulle Socle (Table.spec.md, Contenu).
                    const text = isEmpty ? "—" : typeof raw === "string" ? <OverflowTooltip text={raw} textClass="block min-w-0 truncate">{highlight(raw, terms)}</OverflowTooltip> : (raw as ReactNode);
                    // Ligne double : précision sous le nom, dans la colonne principale (D-273).
                    const content =
                      i === 0 && rowDescription && !doubleRows ? (
                        // Précision sur la même ligne (D-500) : le nom garde sa place, la précision se coupe d'abord.
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="flex min-w-0 flex-[0_1_auto]">{text}</span>
                          {description ? <OverflowTooltip text={description} textClass="block min-w-0 flex-[1_1_0%] truncate text-sm text-fg-3" /> : null}
                        </span>
                      ) : i === 0 && rowDescription ? (
                        <span className="flex min-w-0 flex-col leading-tight">
                          <span className="min-w-0">{text}</span>
                          {description ? <OverflowTooltip text={description} textClass="block min-w-0 truncate text-sm text-fg-3" /> : null}
                        </span>
                      ) : (
                        text
                      );
                    // Interrupteur d'une case (D-631) : il bascule sans sélectionner la ligne.
                    const toggle = i > 0 ? cellSwitch?.(row, col.id) : undefined;
                    if (toggle)
                      return (
                        <Cell key={col.id} className={cx(vCell, "border-b border-line whitespace-nowrap", rowH, padX, insetFocusRing, pinClass(col))}>
                          <CellSwitch toggle={toggle} />
                        </Cell>
                      );
                    // Action d'une case (D-657) : un bouton toujours visible, qui agit sans sélectionner la ligne.
                    const act = i > 0 ? cellAction?.(row, col.id) : undefined;
                    if (act)
                      return (
                        <Cell key={col.id} className={cx(vCell, "border-b border-line whitespace-nowrap", rowH, padX, insetFocusRing, pinClass(col))}>
                          <CellAction action={act} rowTitle={rowTitle(row)} align={col.align} />
                        </Cell>
                      );
                    // Boutons-icônes d'une case (D-667) : toujours visibles, ils agissent sans sélectionner la ligne.
                    const icons = i > 0 ? cellIconActions?.(row, col.id) : undefined;
                    if (icons)
                      return (
                        <Cell key={col.id} className={cx(vCell, "border-b border-line whitespace-nowrap", rowH, padX, insetFocusRing, pinClass(col))}>
                          <CellIconActions actions={icons.slice(0, 2)} align={col.align} />
                        </Cell>
                      );
                    // Case d'une matrice : toute la case ouvre son menu (D-439) ; une case en écart prend son ton (D-440).
                    const menu = i > 0 ? cellMenu?.(row, col.id) : undefined;
                    const tone = i > 0 ? cellTone?.(row, col.id) : undefined;
                    if (menu || tone)
                      return (
                        <Cell
                          key={col.id}
                          className={cx(
                            vCell,
                            "border-b border-line p-0.5 whitespace-nowrap",
                            rowH,
                            i === 0 ? "text-fg" : "text-fg-2",
                            col.align === "end" && "text-end tabular-nums",
                            !menu && insetFocusRing,
                            pinClass(col),
                          )}
                        >
                          {menu ? (
                            <CellMenu menu={menu} align={col.align} tone={tone}>
                              {content}
                            </CellMenu>
                          ) : (
                            <span className={cx(cellBox, tone && TONE_CELL[tone], col.align === "end" && "justify-end")}>
                              <span className="min-w-0 truncate">{content}</span>
                            </span>
                          )}
                        </Cell>
                      );
                    return (
                      <Cell
                        key={col.id}
                        className={cx(
                          vCell,
                          "truncate border-b border-line whitespace-nowrap",
                          virtual && col.align === "end" && "justify-end",
                          rowH,
                          padX,
                          // Sans en-tête, le nombre porte seul son sens : il se lit comme le nom.
                          i === 0 || (simple && col.align === "end") ? "text-fg" : "text-fg-2",
                          i === 0 ? firstCell : simple && col.align === "end" && "font-medium",
                          isEmpty && "text-fg-3",
                          col.align === "end" && "text-end tabular-nums",
                          // Cellule atteinte aux flèches : anneau Socle, pas celui du navigateur (D-425).
                          insetFocusRing,
                          pinClass(col),
                        )}
                      >
                        {i === 0 && meta ? (
                          // Ligne d'un arbre (D-506) : retrait de 16 px par niveau, chevron qui déplie au clic.
                          <span className="flex min-w-0 flex-1 items-center gap-1" style={{ paddingInlineStart: meta.depth * 16 }}>
                            <span
                              aria-hidden
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (meta.expandable) toggleRow(row, !meta.expanded);
                              }}
                              className="inline-grid size-4 shrink-0 place-items-center text-fg-3"
                            >
                              {meta.loading ? <Spinner size="sm" decorative /> : meta.expandable ? meta.expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} /> : null}
                            </span>
                            {rowIcon ? <span className="inline-grid shrink-0 text-fg-2">{rowIcon(row)}</span> : null}
                            <span className="min-w-0 flex-1">{content}</span>
                          </span>
                        ) : i === 0 && rowIcon ? (
                          <span className="flex min-w-0 flex-1 items-center gap-2">
                            <span className="inline-grid shrink-0 text-fg-2">{rowIcon(row)}</span>
                            <span className="min-w-0 flex-1">{content}</span>
                          </span>
                        ) : virtual ? (
                          <span className="block min-w-0 truncate">{content}</span>
                        ) : (
                          content
                        )}
                      </Cell>
                    );
                  })}
                  {withActions && (
                    <Cell className={cx(rowH, "border-b border-line pe-3", virtual && "flex items-center justify-end", insetFocusRing)}>
                      <RowActions actions={rowActions!(row).slice(0, 2)} rowTitle={rowTitle(row)} />
                    </Cell>
                  )}
                </Row>
                );
              }}
            </TableBody>
          </RACTable>
          </MaybeVirtual>
        </ResizableTableContainer>
      )}
      </InGridContext.Provider>
    </div>
  );
}

/** Colonne des actions de ligne : deux boutons-icônes, leur écart et la marge du bord. */
const ACTIONS_W = 78;

/** Largeur par défaut de la première colonne quand d'autres colonnes grandissent (D-477). */
const FIRST_W = 240;

/** Seuil de virtualisation (D-474, abaissé de 100 à 50 par D-565) : au-delà, seules les lignes visibles sont rendues. */
const VIRTUAL_FROM = 50;

/** Virtualisation React Aria (D-474) : hauteurs fixes de ligne et d'en-tête, lues sur les jetons de densité. */
function MaybeVirtual({ virtual, rowHeight, headingHeight, children }: { virtual: boolean; rowHeight: number; headingHeight: number; children: ReactNode }) {
  if (!virtual) return <>{children}</>;
  return (
    <Virtualizer layout={TableLayout} layoutOptions={{ rowHeight, headingHeight }}>
      {children}
    </Virtualizer>
  );
}

/** Lignes de l'app rangées sous leurs lignes de groupe, dans l'ordre de première apparition (D-272). */
function groupRows<T extends { id: string }>(rows: T[], groupBy: (row: T) => string, collapsed: string[]): Array<T | GroupItem> {
  const groups = new Map<string, T[]>();
  for (const r of rows) {
    const g = groupBy(r);
    const list = groups.get(g);
    if (list) list.push(r);
    else groups.set(g, [r]);
  }
  const out: Array<T | GroupItem> = [];
  groups.forEach((list, g) => {
    out.push({ id: GROUP_PREFIX + g, group: g, count: list.length });
    if (!collapsed.includes(g)) out.push(...list);
  });
  return out;
}

/** Ligne de groupe : chevron, nom en gras, « · n lignes », sans fond ; clic, Entrée ou Espace replient (D-272). */
function GroupRow({ item, virtual, colCount, isCollapsed, onToggle, countLabel }: { item: GroupItem; virtual: boolean; colCount: number; isCollapsed: boolean; onToggle: () => void; countLabel: (n: number) => string }) {
  return (
    <Row
      id={item.id}
      textValue={item.group}
      onAction={onToggle}
      data-group={item.group}
      data-collapsed={isCollapsed || undefined}
      className={cx("group/grow cursor-default outline-none data-hovered:[&>*]:bg-hover", virtual && "relative h-full", insetFocusRing)}
    >
      <Cell colSpan={colCount} className={cx("h-(--list-row-h) border-b border-line bg-field px-2 align-middle", virtual && "flex items-center")}>
        {/* Ligne de groupe discrète (D-546) : chevron et libellé en gris, petit texte medium (comme un en-tête de section) ; le nombre de lignes n'est plus
            affiché, il reste dans le nom accessible. Toute la ligne replie ou déplie le groupe. */}
        <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-fg-2">
          <span aria-hidden className={cx("inline-grid shrink-0 text-fg-3", isCollapsed && "-rotate-90")}>
            <ChevronDown size={14} />
          </span>
          <span className="min-w-0 truncate">{item.group}</span>
          <span className="sr-only">· {countLabel(item.count)}</span>
        </span>
      </Cell>
    </Row>
  );
}

/** Proposition sous une ligne (D-808) : elle s'ouvre en glissant, à la hauteur d'une ligne. */
function NoticeRow({ item, virtual, colCount }: { item: NoticeItem; virtual: boolean; colCount: number }) {
  const { icon, text, actions } = item.notice;
  return (
    <Row id={item.id} textValue={typeof text === "string" ? text : ""} data-row-notice={item.noticeOf} className={cx("cursor-default outline-none", virtual && "relative h-full", insetFocusRing)}>
      <Cell colSpan={colCount} className={cx("border-b border-line bg-soft p-0", virtual && "flex items-center", insetFocusRing)}>
        <div className="socle-row-notice flex h-(--list-row-h) min-w-0 flex-1 items-center gap-2.5 overflow-hidden ps-5 pe-3" {...stopRow}>
          {icon ? <span className="inline-grid shrink-0 place-items-center">{icon}</span> : null}
          <span className="min-w-0 flex-1 truncate text-fg-2 [&_b]:font-semibold [&_b]:text-fg [&_strong]:font-semibold [&_strong]:text-fg">{text}</span>
          {actions?.map((a) => <NoticeAction key={a.label} action={a} />)}
        </div>
      </Cell>
    </Row>
  );
}

function NoticeAction({ action }: { action: TableRowNoticeAction }) {
  const [pending, setPending] = useState(false);
  return (
    <SocleButton
      variant={action.primary ? "primary" : "secondary"}
      isPending={pending}
      onPress={() => {
        const result = action.onPress();
        if (!result || typeof (result as Promise<unknown>).then !== "function") return;
        setPending(true);
        const done = () => setPending(false);
        (result as Promise<unknown>).then(done, done);
      }}
    >
      {action.label}
    </SocleButton>
  );
}

const rowActionBox = "inline-grid size-(--icon-btn) shrink-0 place-items-center rounded-md [&>svg]:size-[15px]";

/**
 * Actions d'une ligne, toujours visibles (D-806). Au repos, leur dessin seul ; sur la ligne active (survol, focus,
 * sélection, menu ouvert), les vrais boutons, à la même place.
 * Leur nom reprend la ligne : « Archiver Rapport trimestriel », « Plus d'actions pour Rapport trimestriel ».
 */
function RowActions({ actions, rowTitle }: { actions: TableRowAction[]; rowTitle: string | undefined }) {
  const m = useMessages();
  const name = (label: string) => (!rowTitle ? label : label === m.moreActions ? m.moreActionsFor(rowTitle) : m.rowAction(label, rowTitle));
  return (
    <LazyRowActions
      whenSelected
      className="flex justify-end gap-0.5"
      atRest={actions.map((a) => (
        <span key={a.label} aria-hidden data-row-action-rest="" className={cx(rowActionBox, "text-fg-2")}>
          {a.icon}
        </span>
      ))}
    >
      {actions.map((a) => {
        const button = (
          <Tooltip content={a.label}>
            <Button
              aria-label={name(a.label)}
              {...(a.menu ? { "data-row-menu": "" } : {})}
              {...(a.onPress ? { onPress: a.onPress } : {})}
              className={cx(buttonReset, rowActionBox, "text-fg-2 data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected", focusRing)}
            >
              {a.icon}
            </Button>
          </Tooltip>
        );
        return a.menu ? (
          <DropdownMenu key={a.label} label={a.label} placement="bottom end" trigger={button}>
            {a.menu}
          </DropdownMenu>
        ) : (
          <span key={a.label} className="inline-flex">
            {button}
          </span>
        );
      })}
    </LazyRowActions>
  );
}

/** Boîte d'une case à menu ou teintée : toute la hauteur de la case, trait transparent par défaut. */
const cellBox = "flex h-full min-w-0 items-center rounded-md border border-transparent px-1.5";
/** Ton d'une case en écart, comme l'Usine de OneApp : fond à 10 %, trait à 60 % (avertissement) ou 55 % (danger) (D-440). */
const TONE_CELL: Record<TableCellTone, string> = {
  warning: "border-warning/60 bg-warning/10",
  danger: "border-danger/55 bg-danger/10",
};

/**
 * Case qui ouvre son menu (D-439) : la case entière est le bouton, sans fond propre au survol (la ligne se teinte) ;
 * fond `--selected` tant que le menu est ouvert. Le menu s'ouvre sous la case. Entrée ou Espace l'ouvrent : les
 * flèches gardent la navigation du tableau.
 */
/**
 * Interrupteur d'une case (D-631). Le clic et Espace restent à l'interrupteur : la ligne n'est ni sélectionnée ni
 * ouverte. Pendant une écriture (promesse), la case garde la nouvelle valeur et `aria-busy` ; un rejet la ramène à
 * `isSelected`. Un second clic pendant l'écriture est ignoré.
 */
function CellSwitch({ toggle }: { toggle: TableCellSwitch }) {
  const [pending, setPending] = useState<boolean | null>(null);
  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();
  return (
    <span
      className="flex h-full min-w-0 items-center"
      aria-busy={pending !== null || undefined}
      onPointerDown={stop}
      onClick={stop}
      onDoubleClick={stop}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") event.stopPropagation();
      }}
    >
      <Toggle
        hideLabel
        isSelected={pending ?? toggle.isSelected}
        {...(toggle.isDisabled ? { isDisabled: true } : {})}
        onChange={(next) => {
          if (pending !== null) return;
          const result = toggle.onChange(next);
          if (result && typeof (result as Promise<unknown>).then === "function") {
            setPending(next);
            (result as Promise<unknown>).then(
              () => setPending(null),
              () => setPending(null),
            );
          }
        }}
      >
        {toggle.label}
      </Toggle>
    </span>
  );
}

function CellAction({ action, rowTitle, align }: { action: TableCellAction; rowTitle: string | undefined; align: TableColumn["align"] }) {
  const [pending, setPending] = useState(false);
  const stop = (event: { stopPropagation: () => void }) => event.stopPropagation();
  return (
    <span
      className={cx("flex h-full min-w-0 items-center", align === "end" && "justify-end")}
      onPointerDown={stop}
      onClick={stop}
      onDoubleClick={stop}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") event.stopPropagation();
      }}
    >
      <SocleButton
        size="sm"
        variant="secondary"
        aria-label={action.accessibleLabel ?? (rowTitle ? `${action.label} ${rowTitle}` : action.label)}
        isPending={pending}
        {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})}
        onPress={() => {
          if (pending) return;
          const result = action.onPress();
          if (result && typeof (result as Promise<unknown>).then === "function") {
            setPending(true);
            (result as Promise<unknown>).then(
              () => setPending(false),
              () => setPending(false),
            );
          }
        }}
      >
        {action.label}
      </SocleButton>
    </span>
  );
}

/** Arrête les gestes qui sélectionneraient ou ouvriraient la ligne, pour les contrôles posés dans une case. */
const stopRow = {
  onPointerDown: (event: { stopPropagation: () => void }) => event.stopPropagation(),
  onClick: (event: { stopPropagation: () => void }) => event.stopPropagation(),
  onDoubleClick: (event: { stopPropagation: () => void }) => event.stopPropagation(),
  onKeyDown: (event: { key: string; stopPropagation: () => void }) => {
    if (event.key === " " || event.key === "Enter") event.stopPropagation();
  },
};

function CellIconActions({ actions, align }: { actions: TableCellIconAction[]; align: TableColumn["align"] }) {
  return (
    <span className={cx("flex h-full min-w-0 items-center gap-1", align === "end" && "justify-end")} {...stopRow}>
      {actions.map((action) => (
        <CellIconAction key={action.label} action={action} />
      ))}
    </span>
  );
}

function CellIconAction({ action }: { action: TableCellIconAction }) {
  const [pending, setPending] = useState(false);
  return (
    <IconButton
      icon={action.icon}
      label={action.label}
      isPending={pending}
      tooltipPlacement="start"
      {...(action.disabledReason ? { disabledReason: action.disabledReason } : {})}
      onPress={() => {
        if (pending) return;
        const result = action.onPress();
        if (result && typeof (result as Promise<unknown>).then === "function") {
          setPending(true);
          (result as Promise<unknown>).then(
            () => setPending(false),
            () => setPending(false),
          );
        }
      }}
    />
  );
}

function CellMenu({ menu, align, tone, children }: { menu: TableCellMenu; align: TableColumn["align"]; tone: TableCellTone | undefined; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <Button
        ref={ref}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onPress={() => setOpen(true)}
        className={cx(
          buttonReset,
          cellBox,
          "w-full text-start",
          // Case teintée : son ton reste, le trait se renforce menu ouvert (D-440). Sinon, fond sélectionné (D-439).
          tone ? TONE_CELL[tone] : "aria-expanded:bg-selected",
          tone === "warning" && "aria-expanded:border-warning",
          tone === "danger" && "aria-expanded:border-danger",
          align === "end" && "justify-end",
          insetFocusRing,
        )}
      >
        <span className="min-w-0 truncate">{children}</span>
      </Button>
      <DropdownMenu label={menu.label} {...(menu.title ? { title: menu.title } : {})} placement="bottom start" anchor={ref} isOpen={isOpen} onOpenChange={setOpen}>
        {menu.items}
      </DropdownMenu>
    </>
  );
}

/** 6 lignes squelettes au premier chargement (D-084). */
function Skeleton({ cols }: { cols: number }) {
  return (
    <SkeletonGroup delay={0}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex h-(--list-row-h) items-center gap-6 border-b border-line px-2.5">
          {Array.from({ length: Math.min(cols, 4) }, (_, j) => (
            <Bar key={j} width={j === 0 ? `${38 + ((i * 7) % 20)}%` : "12%"} />
          ))}
        </div>
      ))}
    </SkeletonGroup>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas le tableau (D-572). */
export const Table = memo(TableView) as unknown as (<T extends { id: string }>(props: TableProps<T>) => ReactNode) & { displayName?: string };
Table.displayName = "Table";
