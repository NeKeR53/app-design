/*
 * Gabarit de liste. Spec : ListPage.spec.md. Décisions : D-173 à D-178, D-414 à D-416.
 * L'app décrit sa page par des données ; le gabarit dessine les zones et tous les états.
 */
import { Fragment, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Key, SortDescriptor } from "react-aria-components";
import { Badge } from "../../components/Badge/Badge";
import { Button } from "../../components/Button/Button";
import { TONE_ICON } from "../../lib/statusTone";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { FormattedValue, isEmptyValue, isRichValue, useFormatValue, valueLayout, valueSortKey, type ValueFormat } from "../../components/FormattedValue/FormattedValue";
import { Link } from "../../components/Link/Link";
import { Pagination } from "../../components/Pagination/Pagination";
import { List, type ListItemData } from "../../components/List/List";
import { DropdownMenu } from "../../components/DropdownMenu/DropdownMenu";
import { SearchInput } from "../../components/SearchInput/SearchInput";
import { Select } from "../../components/Select/Select";
import { Table, type TableCellAction, type TableCellIconAction, type TableCellSwitch, type TableColumn, type TableRowAction, type TableRowNotice } from "../../components/Table/Table";
import { StateBar, type StateBarItem } from "../../components/StateBar/StateBar";
import { IconButton } from "../../components/IconButton/IconButton";
import { ArrowUpDown, MoreHorizontal } from "../../icons";
import { norm } from "../../lib/results";
import { ActionBar, arrangeActions, useActionRunner, type Action } from "../../patterns/ActionBar/ActionBar";
import { useMessages, useStoredState } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { DropOverlay, useFileDrop } from "../../lib/fileDrop";
import { useTopBarActions } from "../../patterns/AppShell/TopBarActions";
import { SettingsZoneContext } from "../../lib/edgeZone";
import { BandContext, ZONE_BAND } from "../../patterns/AppShell/contentZone";
import { TileGrid, TilePreview, type ListPageThumbnail, type TileData } from "./TileGrid";

export type { ListPageThumbnail } from "./TileGrid";

/** Une colonne, décrite par sa donnée : le type fixe format, alignement, largeur et tri (D-172). */
export interface ListPageColumn<Row> extends ValueFormat {
  /** Identifiant ; lu dans la ligne (`row[id]`) sauf si `value` est donné. */
  id: string;
  /** En-tête court : « État », « Montant ». */
  label: string;
  /** Valeur de la ligne, quand elle ne se lit pas dans `row[id]`. */
  value?: (row: Row) => unknown;
  /**
   * Pour `status` : le mot propre à la ligne, à la place de celui de l'état (« Expire demain » pour « À traiter »).
   * L'icône, la couleur, le tri et la barre d'états restent ceux de l'état (D-805).
   */
  statusText?: (row: Row) => string | undefined;
  /** Défaut : vrai. */
  sortable?: boolean;
  /** Toujours affichée : le menu « Colonnes » ne la masque pas. La première colonne l'est toujours. */
  required?: boolean;
  /**
   * Interrupteur dans la case (D-631), variante `table`, pas pour la première colonne : un oui / non qui s'applique
   * tout de suite. La valeur se lit comme les autres (`row[id]` ou `value`) : elle sert au tri et à la recherche.
   * `onChange` peut rendre une promesse : un rejet ramène la case à sa valeur.
   */
  switch?: {
    /** Nom accessible : « Activer pptx-maison ». */
    label: (row: Row) => string;
    onChange: (row: Row, isSelected: boolean) => void | Promise<unknown>;
    isDisabled?: (row: Row) => boolean;
  };
  /**
   * Bouton d'action toujours visible dans la case (D-663, `Table cellAction`, D-657), variante `table`, pas pour la
   * première colonne : l'action principale de la ligne selon son état (Installer, Mettre à jour). `undefined` : case
   * vide. La colonne ne se trie pas, ne se masque pas et reste collée à droite (D-660).
   */
  action?: (row: Row) => TableCellAction | undefined;
  /**
   * Boutons-icônes toujours visibles dans la case (D-667, `Table cellIconActions`), variante `table`, pas pour la
   * première colonne : un ou deux, les actions de la ligne selon son état (Installer ; Relancer et Désinstaller). La
   * colonne garde la place de deux boutons, ne se trie pas, ne se masque pas et reste collée à droite (D-660).
   */
  iconActions?: (row: Row) => TableCellIconAction[];
  /** Masquée d'abord quand la place manque (`Table`, D-660) : la plus grande priorité part la première. */
  priority?: number;
}

/** Un filtre de la barre : un `Select` « Tous les … » suivi des options (D-174). */
export interface ListPageFilter<Row> {
  id: string;
  /** Nom du filtre : « État ». */
  label: string;
  /** Première entrée, sans filtre : « Tous les états ». */
  allLabel: string;
  options: ReadonlyArray<{ id: string; label: string }>;
  /** Clé (ou clés) de la ligne comparée aux options. Défaut : `row[id]`. */
  value?: (row: Row) => string | ReadonlyArray<string> | null | undefined;
}

/**
 * Barre d'états proportionnelle au-dessus de la liste (D-809) : une part par état, large comme son montant ou son
 * nombre ; un clic filtre la liste, un second clic la rend entière.
 */
export interface ListPageStates {
  /** `id` d'une colonne `status` : ses `statuses` donnent les états, leur ordre, leur mot, leur ton et leur icône. */
  column: string;
  /** `id` d'une colonne `money`, `number` ou `duration` dont la somme fait la part. Sans elle : le nombre de lignes. */
  amount?: string;
  /** Mot de la barre, au pluriel, quand il diffère de celui de la ligne : `{ accepte: "Acceptés" }`. */
  labels?: Readonly<Record<string, string>>;
  /** `remote` : le montant ou le nombre de chaque état, sur toute la collection ; sans lui, pas de barre en `remote`. */
  totals?: Readonly<Record<string, number>>;
}

export interface ListPageSort {
  column: string;
  direction: "ascending" | "descending";
}

/** État de la page, signalé à `onStateChange` (D-174). `page` commence à 1. */
export interface ListPageState {
  query: string;
  filters: Readonly<Record<string, string>>;
  sort: ListPageSort | null;
  page: number;
  /** Avec `pagination.pageSizes` seulement : lignes par page choisies. */
  pageSize?: number;
  /** `remote` et `allowSelectAll` : l'utilisateur a choisi « Sélectionner les N éléments ». */
  selection?: "all";
}

/** Portée d'une action groupée : les lignes cochées, ou tous les éléments qui correspondent. */
export type ListPageSelection = "rows" | "all";

export interface ListPageProps<Row extends { id: string }> {
  /** Titre de la page : « Demandes ». */
  title: string;
  /** Actions de la page (zone `header`) ; l'action `primary` revient dans l'état vide. */
  actions?: ReadonlyArray<Action>;
  /** Les lignes. `undefined` : premier chargement. */
  rows: ReadonlyArray<Row> | undefined;
  columns: ReadonlyArray<ListPageColumn<Row>>;
  /** `table` (défaut), `list`, ou `grid` : des vignettes (catalogue, documents) (D-414). */
  layout?: "table" | "list" | "grid";
  /** Pour `list` et `grid` : l'`id` de la colonne qui donne chaque pièce. Défaut : titre = première colonne. */
  item?: { title: string; subtitle?: string; meta?: string; status?: string };
  /** Pour `grid` (aperçu 4:3) et `list` (visuel de 40 px) : l'image de l'élément, ou son type de fichier (D-414). */
  thumbnail?: (row: Row) => ListPageThumbnail | undefined;
  /** Recherche dans la barre. Défaut : vrai. */
  search?: boolean | { label?: string; text?: (row: Row) => string };
  /** Trois au plus. */
  filters?: ReadonlyArray<ListPageFilter<Row>>;
  /** Barre d'états proportionnelle, qui filtre (D-809). Elle remplace le filtre `Select` de la même colonne. */
  states?: ListPageStates;
  /**
   * En-têtes de colonnes, variante `table` (D-806). `auto` (défaut) : une liste simple n'en a pas ; au-delà de quatre
   * colonnes, avec des cases à cocher, ou quand une valeur ne se comprend pas seule (un oui / non, un nombre sans unité,
   * deux dates), ils sont là. Sans en-têtes, le tri passe dans le bouton « Trier ».
   */
  headers?: "auto" | "visible" | "hidden";
  /** Proposition posée sous une ligne, avec une ou deux actions à texte (`Table rowNotice`, D-808), variante `table`. */
  rowNotice?: (row: Row) => TableRowNotice | undefined;
  /** Actions d'une ligne (zone `row`), toujours visibles (D-806). */
  rowActions?: (row: Row) => ReadonlyArray<Action>;
  selectionMode?: "single" | "multiple";
  /** Ligne sélectionnée (panneau de détail). */
  selectedId?: string | null;
  onSelect?: (row: Row | null) => void;
  /**
   * File de tri (`single`) : quand la ligne sélectionnée quitte `rows` (traitée, déplacée, supprimée), `onSelect`
   * reçoit la ligne qui la suivait à l'écran, ou la précédente si c'était la dernière, ou `null` (D-415). Défaut : faux.
   */
  advanceOnRemove?: boolean;
  /**
   * Actions groupées sur les lignes cochées (`multiple`) (D-178). `selection` vaut `"all"` après
   * « Sélectionner les N éléments » : `rows` sont alors les lignes connues ; en `remote`, l'app agit sur tout.
   */
  selectionActions?: (rows: ReadonlyArray<Row>, selection: ListPageSelection) => ReadonlyArray<Action>;
  /** Après « tout cocher » sur la page, propose « Sélectionner les N éléments » quand il en reste ailleurs. Défaut : faux. */
  allowSelectAll?: boolean;
  /** Menu « Colonnes » dans la barre : l'utilisateur masque des colonnes ; choix mémorisé. Défaut : faux. */
  allowColumnChoice?: boolean;
  /** Tri à trois états : croissant, décroissant, puis ordre d'origine. Défaut : faux. */
  allowsUnsort?: boolean;
  /** Ouverture : double-clic ou Entrée (D-021). */
  onOpen?: (row: Row) => void;
  /**
   * Pied de liste (D-175). Défaut : `{ mode: "more", pageSize: 50 }`. `pageSizes` (mode `pages`) :
   * choix des lignes par page, mémorisé ; `true` vaut `[25, 50, 100]`.
   */
  pagination?: { mode?: "more" | "pages"; pageSize?: number; pageSizes?: true | ReadonlyArray<number> };
  /**
   * Nom de ce qui est compté dans le pied, au singulier et au pluriel : « 6 modules » au lieu de
   * « 6 éléments » (D-455). Le pluriel suit la langue de `messages`.
   */
  itemName?: { one: string; other: string };
  /**
   * Compteur du pied (D-665). Défaut : vrai. `false` : quand tout est affiché et sans `summary`, pas de pied ; le
   * pied ne revient que pour « Afficher plus », la pagination ou un résumé.
   */
  count?: boolean;
  /**
   * Résumé de la collection, après le compteur du pied et séparé par « · » :
   * `["1 à configurer", "2 mises à jour"]` (D-455). L'app compte et écrit chaque phrase ;
   * une phrase vide est ignorée.
   */
  summary?: ReadonlyArray<string | false | null | undefined>;
  /** État vide (D-176). */
  empty: { title: string; description?: string; icon?: ReactNode };
  /** L'utilisateur n'a pas le droit de voir la liste : état « accès refusé » à la place de tout le reste. */
  isForbidden?: boolean;
  /** Textes de l'accès refusé. Défaut : « Vous n'avez pas accès à cette liste », « Demandez l'accès à un administrateur. » */
  forbidden?: { title?: string; description?: string };
  /** Avec `isForbidden` : bouton « Demander l'accès ». */
  onRequestAccess?: () => void;
  /** Rechargement avec des lignes déjà là (D-084). */
  isLoading?: boolean;
  /** Le dernier chargement a échoué (D-085). */
  hasError?: boolean;
  onRetry?: () => void;
  /** Date de la dernière lecture réussie : en erreur avec des lignes, le bandeau dit l'âge des données (D-434). */
  updatedAt?: Date | number | string | undefined;
  /** Données côté serveur : rien n'est filtré, trié ni découpé ici (D-174). */
  remote?: boolean;
  /** `remote` : nombre total d'éléments qui correspondent. */
  total?: number;
  onStateChange?: (state: ListPageState) => void;
  /** Clé de mémorisation des filtres et du tri (D-177). Défaut : `title`. */
  storageId?: string;
  onActionError?: (action: Action, error: unknown) => void;
  onActionDone?: (action: Action) => void;
  /** Fichiers déposés n'importe où sur la page (D-416). Sans lui, pas de dépôt DOM. */
  onDropFiles?: (files: File[]) => void;
  /** Survol de fichiers vu par l'app (glisser-déposer du système, Tauri) : affiche le cadre de dépôt. */
  isDraggingFiles?: boolean;
  /** Texte du cadre de dépôt. Défaut : « Déposez les fichiers pour les ajouter » (i18n). */
  dropLabel?: string;
}

const DATES = new Set<ValueFormat["type"]>(["date", "datetime", "relative"]);
const AMBIGUOUS = new Set<ValueFormat["type"]>(["number", "boolean"]);
/** Au-delà, une ligne se lit comme un tableau : les en-têtes restent (D-806). */
const SIMPLE_COLUMNS = 4;

/** Une liste simple : quatre colonnes au plus, et chaque valeur dit seule ce qu'elle est (D-806). */
function isSimpleList<Row>(columns: ReadonlyArray<ListPageColumn<Row>>): boolean {
  if (columns.length > SIMPLE_COLUMNS) return false;
  const typed = columns.slice(1).filter((c) => !c.action && !c.iconActions);
  if (typed.some((c) => c.switch || AMBIGUOUS.has(c.type))) return false;
  // Deux valeurs du même genre (deux dates, deux montants) ne se distinguent que par leur en-tête.
  const kinds = typed.map((c) => (DATES.has(c.type) ? "date" : c.type)).filter((t) => t !== undefined && t !== "text");
  return new Set(kinds).size === kinds.length;
}

type ReadFn<Row> = (row: Row, column: ListPageColumn<Row>) => unknown;

export function ListPage<Row extends { id: string }>({
  title,
  actions = [],
  rows,
  columns,
  layout = "table",
  item,
  thumbnail,
  search = true,
  filters: givenFilters = [],
  states,
  headers = "auto",
  rowNotice,
  rowActions,
  selectionMode = "single",
  selectedId,
  onSelect,
  advanceOnRemove = false,
  selectionActions,
  allowSelectAll = false,
  allowColumnChoice = false,
  allowsUnsort = false,
  onOpen,
  pagination,
  itemName,
  count = true,
  summary,
  empty,
  isForbidden = false,
  forbidden,
  onRequestAccess,
  isLoading = false,
  hasError = false,
  updatedAt,
  onRetry,
  remote = false,
  total: totalProp,
  onStateChange,
  storageId,
  onActionError,
  onActionDone,
  onDropFiles,
  isDraggingFiles,
  dropLabel,
}: ListPageProps<Row>) {
  const m = useMessages();
  const fmt = useFormatValue();
  const key = `listpage:${storageId ?? title}`;
  const { dropProps, showDrop } = useFileDrop({ onDropFiles, isDraggingFiles });
  const mode = pagination?.mode ?? "more";
  // Lignes par page au choix (mode `pages`), mémorisées par page (D-177).
  const sizes = mode === "pages" && pagination?.pageSizes ? (pagination.pageSizes === true ? [25, 50, 100] : [...pagination.pageSizes]) : null;
  const [storedSize, setStoredSize] = useStoredState<number | null>(`${key}:pageSize`, null);
  const baseSize = pagination?.pageSize ?? 50;
  const pageSize = Math.max(1, sizes ? (storedSize && sizes.includes(storedSize) ? storedSize : sizes.includes(baseSize) ? baseSize : (sizes[0] ?? baseSize)) : baseSize);
  const nf = useMemo(() => new Intl.NumberFormat(m.locale), [m.locale]);
  // Colonnes masquées par l'utilisateur, mémorisées par page (D-007).
  const [hiddenCols, setHiddenCols] = useStoredState<string[]>(`${key}:hidden`, []);

  // Filtres et tri mémorisés, recherche oubliée (D-177).
  const [storedFilters, setStoredFilters] = useStoredState<Record<string, string>>(`${key}:filters`, {});
  const [sort, setSort] = useStoredState<ListPageSort | null>(`${key}:sort`, null);
  const [query, setQuery] = useState("");
  const [searchVersion, setSearchVersion] = useState(0);
  const [page, setPage] = useState(1);
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  // « Sélectionner les N éléments » : tous les éléments qui correspondent, chargés ou non.
  const [allSelected, setAllSelected] = useState(false);

  // La barre d'états est un filtre comme un autre (D-809) : mémorisé, signalé, effacé avec eux. Le `Select` de la même
  // colonne ne fait pas doublon.
  const stateColumn = states ? columns.find((c) => c.id === states.column) : undefined;
  const stateId = stateColumn?.id;
  const amountId = states?.amount;
  const filters = stateId !== undefined && givenFilters.some((f) => f.id === stateId) ? givenFilters.filter((f) => f.id !== stateId) : givenFilters;
  const known = new Set(filters.map((f) => f.id));
  if (stateId !== undefined) known.add(stateId);
  const activeFilters = Object.fromEntries(Object.entries(storedFilters).filter(([id, v]) => v && known.has(id)));
  const criteria = query !== "" || Object.keys(activeFilters).length > 0;

  const read: ReadFn<Row> = (row, column) => (column.value ? column.value(row) : (row as Record<string, unknown>)[column.id]);
  const byId = new Map(columns.map((c) => [c.id, c]));

  // État signalé à l'app à chaque changement (mode `remote` surtout).
  const state = JSON.stringify({ query, filters: activeFilters, sort, page, ...(sizes ? { pageSize } : {}), ...(remote && allSelected ? { selection: "all" } : {}) });
  // Une recherche ou un filtre change ce que « tous » désigne : la sélection « tout » s'efface.
  const criteriaKey = JSON.stringify({ query, filters: activeFilters });
  useEffect(() => {
    setAllSelected(false);
  }, [criteriaKey]);
  const reported = useRef(state);
  const report = useRef(onStateChange);
  report.current = onStateChange;
  useEffect(() => {
    if (reported.current === state) return;
    reported.current = state;
    report.current?.(JSON.parse(state) as ListPageState);
  }, [state]);

  const setFilter = (id: string, value: string | null) => {
    setStoredFilters({ ...activeFilters, [id]: value ?? "" });
    setPage(1);
  };
  const clearCriteria = () => {
    setQuery("");
    setSearchVersion((v) => v + 1);
    setStoredFilters({});
    setPage(1);
  };

  // Recherche, filtres et tri locaux (D-174), sauf en mode `remote`.
  const { matching, weights } = useMemo(() => {
    const all = rows ?? [];
    // Poids de chaque état, sur ce que la recherche et les autres filtres gardent : la barre dit toujours ce que
    // montrerait chacune de ses parts.
    const sums = new Map<string, number>();
    if (remote) return { matching: [...all], weights: sums };
    const amountColumn = amountId === undefined ? undefined : byId.get(amountId);
    const words = norm(query).split(/\s+/).filter(Boolean);
    const textOf = (row: Row) =>
      typeof search === "object" && search.text ? search.text(row) : columns.map((c) => c.statusText?.(row) ?? fmt(read(row, c), c)).join(" ");
    const result = all.filter((row) => {
      for (const f of filters) {
        const wanted = activeFilters[f.id];
        if (!wanted) continue;
        const v = f.value ? f.value(row) : (row as Record<string, unknown>)[f.id];
        const ok = Array.isArray(v) ? v.includes(wanted) : String(v ?? "") === wanted;
        if (!ok) return false;
      }
      if (words.length) {
        const text = norm(textOf(row));
        if (!words.every((w) => text.includes(w))) return false;
      }
      if (!stateColumn) return true;
      const state = String(read(row, stateColumn) ?? "");
      const weight = amountColumn ? Number(read(row, amountColumn) ?? 0) : 1;
      sums.set(state, (sums.get(state) ?? 0) + (Number.isFinite(weight) ? weight : 0));
      const wanted = activeFilters[stateColumn.id];
      return !wanted || state === wanted;
    });
    const col = sort ? byId.get(sort.column) : undefined;
    if (!col || !sort) return { matching: result, weights: sums };
    const dir = sort.direction === "descending" ? -1 : 1;
    const collator = new Intl.Collator(m.locale, { numeric: true, sensitivity: "base" });
    const sorted = result
      .map((row) => {
        const v = read(row, col);
        return { row, empty: isEmptyValue(v), k: valueSortKey(v, col), t: fmt(v, col) };
      })
      .sort((a, b) => {
        // Valeur vide toujours en dernier (D-172).
        if (a.empty !== b.empty) return a.empty ? 1 : -1;
        const c = a.k !== null && b.k !== null ? a.k - b.k : collator.compare(a.t, b.t);
        return c * dir;
      })
      .map((x) => x.row);
    return { matching: sorted, weights: sums };
  }, [rows, remote, query, criteriaKey, sort, columns, filters, amountId, stateId, search, fmt, m.locale]);

  const total = remote ? (totalProp ?? matching.length) : matching.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, pages);
  const shown = remote ? matching : mode === "pages" ? matching.slice((current - 1) * pageSize, current * pageSize) : matching.slice(0, current * pageSize);

  // File de tri (D-415) : la ligne sélectionnée quitte `rows` ; la sélection passe à celle qui la suivait à l'écran.
  // L'ordre lu est celui du rendu précédent (tri, filtres, page), gardé tant que des lignes sont là.
  const shownKey = rows === undefined ? null : shown.map((r) => r.id).join("\u0000");
  const lastShown = useRef<string[]>([]);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  useEffect(() => {
    if (!advanceOnRemove || selectionMode !== "single" || !selectedId || rows === undefined) return;
    if (rows.some((r) => r.id === selectedId)) return;
    const previous = lastShown.current;
    const at = previous.indexOf(selectedId);
    if (at < 0) return;
    const visible = new Map(shown.map((r) => [r.id, r]));
    const next = previous.slice(at + 1).find((id) => visible.has(id)) ?? previous.slice(0, at).reverse().find((id) => visible.has(id));
    selectRef.current?.(next ? (visible.get(next) ?? null) : null);
    // Seul un changement des lignes compte : une recherche ou un tri ne déplace pas la sélection.
  }, [rows]);
  useEffect(() => {
    if (shownKey !== null) lastShown.current = shownKey ? shownKey.split("\u0000") : [];
  }, [shownKey]);

  // Les cases cochées restent dans les lignes qui correspondent : une recherche, un filtre ou un
  // rechargement décoche les lignes masquées. Le compte de la barre de sélection est donc toujours
  // celui des lignes que l'action groupée touchera (D-178).
  useEffect(() => {
    const visible = new Set(matching.map((r) => r.id));
    setChecked((prev) => {
      const kept = [...prev].filter((id) => visible.has(id));
      return kept.length === prev.size ? prev : new Set(kept);
    });
  }, [matching]);

  // Pied « pages » : une nouvelle page s'affiche depuis son début. `Pagination` garde le focus (D-359).
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (el.scrollTop > 0) el.scrollTop = 0;
    });
  }, [current]);

  const firstLoad = rows === undefined;
  const isEmpty = !firstLoad && !hasError && (rows.length === 0 && (!remote || !criteria));
  // Actions de l'en-tête : la principale passe dans l'état vide (D-176) ; aucune sur une liste refusée.
  const headerActions = isForbidden ? [] : isEmpty ? actions.map((a) => (a.primary ? { ...a, isHidden: true } : a)) : actions;
  // La barre du haut de l'app reçoit les actions quand elle le permet : la page n'a plus d'en-tête, son titre est
  // déjà dans la barre du haut (D-561).
  // Dans une rubrique pleine de SettingsPage, la rubrique a déjà son en-tête (D-824) : pas de titre ici, et les actions
  // vont au bout de la barre d'outils.
  const inSettings = useContext(SettingsZoneContext);
  const { hosted: inTopBar, local: bandActions } = useTopBarActions(headerActions, { subject: title, onError: onActionError, onDone: onActionDone });
  const settingsActions = inSettings && !inTopBar && headerActions.some((a) => !a.isHidden) && (
    <ActionBar zone="toolbar" actions={headerActions} subject={title} {...(onActionError ? { onError: onActionError } : {})} {...(onActionDone ? { onDone: onActionDone } : {})} />
  );
  const stateLabel = (id: string) => states?.labels?.[id] ?? stateColumn?.statuses?.[id]?.label ?? id;
  const activeState = stateId === undefined ? undefined : activeFilters[stateId];
  const terms = [...query.split(/\s+/).filter(Boolean), ...(activeState ? [stateLabel(activeState)] : []), ...filters.flatMap((f) => f.options.filter((o) => o.id === activeFilters[f.id]).map((o) => o.label))];

  const { run } = useActionRunner({ onError: onActionError, onDone: onActionDone });
  const toRowActions = (row: Row): TableRowAction[] => {
    if (!rowActions) return [];
    const { icons, menu, danger } = arrangeActions(rowActions(row), "row");
    const out: TableRowAction[] = icons.map((a) => ({ icon: a.icon, label: a.label, onPress: () => void run(a) }));
    if (menu.length + danger.length > 0) {
      const entry = (a: Action) => (
        <DropdownMenu.Item key={a.id} id={a.id} label={a.label} onAction={() => void run(a)} {...(a.icon ? { icon: a.icon } : {})} {...(a.shortcut ? { shortcut: a.shortcut } : {})} {...(a.danger ? { danger: true } : {})} {...(a.isDisabled ? { isDisabled: true } : {})} />
      );
      out.push({
        icon: <MoreHorizontal />,
        label: m.moreActions,
        menu: (
          <Fragment>
            {menu.map(entry)}
            {menu.length > 0 && danger.length > 0 && <DropdownMenu.Separator />}
            {danger.map(entry)}
          </Fragment>
        ),
      });
    }
    return out;
  };

  const bare = layout === "table" && (headers === "hidden" || (headers === "auto" && selectionMode !== "multiple" && isSimpleList(columns)));
  const rowById = new Map((rows ?? []).map((r) => [r.id, r]));
  const multiple = selectionMode === "multiple";
  const selectionProps = {
    selectionMode,
    selectedKeys: multiple ? (allSelected ? shown.map((r) => r.id) : [...checked]) : selectedId ? [selectedId] : [],
    onSelectionChange: (keys: Set<Key>) => {
      const ids = [...keys].map(String);
      if (multiple) {
        setChecked(new Set(ids));
        setAllSelected(false);
      }
      onSelect?.(ids.length === 1 ? (rowById.get(ids[0]!) ?? null) : null);
    },
    ...(onOpen ? { onAction: (id: string) => { const r = rowById.get(id); if (r) onOpen(r); } } : {}),
    isLoading: firstLoad || isLoading,
    hasError,
    ...(onRetry ? { onRetry } : {}),
    ...(updatedAt !== undefined ? { updatedAt } : {}),
    searchTerms: criteria ? terms : [],
    onClearSearch: clearCriteria,
  };

  const cellText = (row: Row, column: ListPageColumn<Row>): ReactNode => {
    const v = read(row, column);
    if (isEmptyValue(v)) return null;
    const own = column.type === "status" ? column.statusText?.(row) : undefined;
    if (own) {
      const s = column.statuses?.[String(v)];
      return (
        <Badge tone={s?.tone ?? "neutral"} icon={s?.icon ?? TONE_ICON[s?.tone ?? "neutral"]}>
          {own}
        </Badge>
      );
    }
    return isRichValue(column.type) ? <FormattedValue value={v} {...column} /> : fmt(v, column);
  };

  let list: ReactNode;
  if (layout === "list" || layout === "grid") {
    const pick = (row: Row, id: string | undefined) => {
      const c = id ? byId.get(id) : undefined;
      if (!c) return undefined;
      const v = read(row, c);
      return isEmptyValue(v) ? undefined : fmt(v, c);
    };
    const titleId = item?.title ?? columns[0]?.id;
    const items: TileData[] = shown.map((row) => {
      const statusCol = item?.status ? byId.get(item.status) : undefined;
      const sv = statusCol ? read(row, statusCol) : undefined;
      const subtitle = pick(row, item?.subtitle);
      const meta = pick(row, item?.meta);
      const thumb = thumbnail?.(row);
      return {
        id: row.id,
        title: pick(row, titleId) ?? row.id,
        ...(subtitle ? { subtitle } : {}),
        ...(meta ? { meta } : {}),
        ...(statusCol && !isEmptyValue(sv) ? { status: { label: fmt(sv, statusCol), tone: statusCol.statuses?.[String(sv)]?.tone ?? "neutral" } } : {}),
        ...(thumb ? { thumbnail: thumb } : {}),
      };
    });
    const actionsOf = rowActions ? { itemActions: (it: { id: string }) => toRowActions(rowById.get(it.id)!) } : {};
    if (layout === "grid") {
      list = <TileGrid label={title} items={items} {...selectionProps} {...actionsOf} />;
    } else {
      const listItems: ListItemData[] = items.map(({ thumbnail: thumb, ...rest }) => (thumbnail ? { ...rest, visual: <TilePreview thumbnail={thumb} size="row" /> } : rest));
      list = <List label={title} items={listItems} {...(thumbnail ? { leading: "thumbnail" as const } : {})} {...selectionProps} {...actionsOf} />;
    }
  } else {
    // Colonne de texte qui prend la place restante : la première colonne de texte après le nom (une description). Le
    // nom garde alors sa largeur par défaut et se règle comme les autres colonnes (D-639).
    const growIndex = columns.findIndex((c, i) => i > 0 && !c.switch && !c.action && !c.iconActions && (c.type ?? "text") === "text");
    const tableColumns: TableColumn[] = columns.map((c, i) => {
      // Une case d'action garde la place de son bouton, collée à droite, ni triée ni masquée (D-663).
      if (c.action && i > 0) return { id: c.id, label: c.label, align: "start", sortable: false, width: 150, required: true, pinned: "end" };
      // Des boutons-icônes gardent la place de deux boutons, collés à droite, ni triés ni masqués (D-667).
      if (c.iconActions && i > 0) return { id: c.id, label: c.label, align: "start", sortable: false, width: 88, required: true, pinned: "end" };
      // Une case à interrupteur garde la largeur d'un oui / non (D-631).
      const l = c.switch && i > 0 ? { align: "start" as const, width: 90 } : valueLayout(c.type);
      return { id: c.id, label: c.label, align: l.align, sortable: c.sortable ?? true, ...(i > 0 && l.width ? { width: l.width } : {}), ...(i === growIndex ? { grow: true } : {}), ...(c.required ? { required: true } : {}), ...(i > 0 && c.priority !== undefined ? { priority: c.priority } : {}) };
    });
    const actionOf = (row: Row, id: string): TableCellAction | undefined => byId.get(id)?.action?.(row);
    const iconActionsOf = (row: Row, id: string): TableCellIconAction[] | undefined => byId.get(id)?.iconActions?.(row);
    // Interrupteur d'une case (D-631) : sa valeur est celle de la colonne.
    const switchOf = (row: Row, id: string): TableCellSwitch | undefined => {
      const column = byId.get(id);
      const toggle = column?.switch;
      if (!column || !toggle) return undefined;
      const value = column.value ? column.value(row) : (row as Record<string, unknown>)[column.id];
      return {
        label: toggle.label(row),
        isSelected: value === true || value === 1 || value === "true",
        onChange: (next) => toggle.onChange(row, next),
        ...(toggle.isDisabled?.(row) ? { isDisabled: true } : {}),
      };
    };
    // Tri : `null` (trois états, `allowsUnsort`) rend l'ordre d'origine.
    const onSort = (d: SortDescriptor | null) => {
      setSort(d ? { column: String(d.column), direction: d.direction } : null);
      setPage(1);
    };
    list = (
      <Table
        label={title}
        storageId={key}
        columns={tableColumns}
        rows={shown}
        renderCell={(row, id) => (byId.get(id)!.action || byId.get(id)!.iconActions ? null : cellText(row, byId.get(id)!))}
        {...(columns.some((c, i) => i > 0 && c.switch) ? { cellSwitch: switchOf } : {})}
        {...(columns.some((c, i) => i > 0 && c.action) ? { cellAction: actionOf } : {})}
        {...(columns.some((c, i) => i > 0 && c.iconActions) ? { cellIconActions: iconActionsOf } : {})}
        {...selectionProps}
        {...(sort ? { sortDescriptor: sort as SortDescriptor } : {})}
        {...(allowsUnsort ? { allowsUnsort: true as const, onSortChange: onSort } : { onSortChange: onSort })}
        {...(allowColumnChoice ? { hiddenColumns: hiddenCols } : {})}
        {...(rowActions ? { rowActions: toRowActions } : {})}
        {...(rowNotice ? { rowNotice } : {})}
        headers={bare ? "hidden" : "visible"}
      />
    );
  }

  // Barre d'états (D-809) : les états de la colonne, dans leur ordre ; un état inconnu suit.
  const stateItems: StateBarItem[] = [];
  if (states && stateColumn && !firstLoad) {
    const totals = states.totals ?? (remote ? undefined : Object.fromEntries(weights));
    const amountColumn = amountId === undefined ? undefined : byId.get(amountId);
    const ids = totals ? [...new Set([...Object.keys(stateColumn.statuses ?? {}), ...Object.keys(totals)])] : [];
    for (const id of ids) {
      if (!id) continue;
      const s = stateColumn.statuses?.[id];
      const value = totals?.[id] ?? 0;
      stateItems.push({
        id,
        label: stateLabel(id),
        value,
        // Un montant se lit d'un coup d'œil : sans centimes, sauf si la colonne les demande.
        valueText: amountColumn ? fmt(value, { ...amountColumn, decimals: amountColumn.decimals ?? 0 }) : nf.format(value),
        ...(s ? { tone: s.tone, ...(s.icon ? { icon: s.icon } : {}) } : {}),
      });
    }
  }
  const stateBar =
    stateColumn && stateItems.length > 0 ? (
      <StateBar label={stateColumn.label} items={stateItems} value={activeState || null} onChange={(id) => setFilter(stateColumn.id, id)} />
    ) : null;

  // Sans en-têtes, le tri passe dans un bouton (D-806) : une colonne, puis un sens.
  const sortable = columns.filter((c) => (c.sortable ?? true) && !c.action && !c.iconActions);
  const sortMenu =
    bare && sortable.length > 0 && !(multiple && checked.size > 0) ? (
      <DropdownMenu label={m.sort} placement="bottom end" trigger={<IconButton icon={<ArrowUpDown />} label={m.sort} />}>
        <DropdownMenu.Section
          selectionMode="single"
          selectedKeys={sort ? [sort.column] : []}
          onSelectionChange={(keys) => {
            const column = [...keys][0];
            setSort(column === undefined ? null : { column: String(column), direction: sort?.direction ?? "ascending" });
            setPage(1);
          }}>
          {sortable.map((c) => (
            <DropdownMenu.Item key={c.id} id={c.id} label={c.label} />
          ))}
        </DropdownMenu.Section>
        <DropdownMenu.Separator />
        <DropdownMenu.Section
          selectionMode="single"
          selectedKeys={[sort?.direction ?? "ascending"]}
          onSelectionChange={(keys) => {
            const direction = [...keys][0] === "descending" ? "descending" : "ascending";
            const column = sort?.column ?? sortable[0]!.id;
            setSort({ column, direction });
            setPage(1);
          }}>
          <DropdownMenu.Item id="ascending" label={m.sortAscending} />
          <DropdownMenu.Item id="descending" label={m.sortDescending} />
        </DropdownMenu.Section>
      </DropdownMenu>
    ) : null;

  const searchLabel = typeof search === "object" && search.label ? search.label : title.toLocaleLowerCase(m.locale);
  const checkedRows = allSelected ? matching : [...checked].map((id) => rowById.get(id)).filter((r): r is Row => Boolean(r));
  const clearChecked = () => {
    setChecked(new Set());
    setAllSelected(false);
  };
  // Toute la page cochée et d'autres éléments ailleurs : « Sélectionner les N éléments » (D-345).
  const canSelectAll = allowSelectAll && multiple && !allSelected && shown.length > 0 && total > shown.length && shown.every((r) => checked.has(r.id));
  const countText = allSelected ? m.allSelectedCount(nf.format(total)) : m.selectedCount(nf.format(checkedRows.length));

  // Menu « Colonnes » : une case par colonne ; la première et les `required` restent cochées (D-346).
  const columnsMenu =
    allowColumnChoice && layout === "table" ? (
      <span>
        <DropdownMenu
          label={m.columns}
          placement="bottom end"
          trigger={
            <Button variant="subtle" size="sm">
              {m.columns}
            </Button>
          }
        >
          <DropdownMenu.Section
            selectionMode="multiple"
            selectedKeys={columns.filter((c, i) => i === 0 || c.required || !hiddenCols.includes(c.id)).map((c) => c.id)}
            onSelectionChange={(keys) => setHiddenCols(columns.filter((c, i) => i > 0 && !c.required && !keys.has(c.id)).map((c) => c.id))}
          >
            {columns.map((c, i) => (
              <DropdownMenu.Item key={c.id} id={c.id} label={c.label} {...(i === 0 || c.required ? { isDisabled: true } : {})} />
            ))}
          </DropdownMenu.Section>
        </DropdownMenu>
      </span>
    ) : null;

  const toolbar =
    multiple && checkedRows.length > 0 ? (
      // Sous un `TopBarActionsProvider`, la sélection prend la place du bandeau gris, à la même hauteur (D-593) : rien
      // ne bouge quand on coche.
      <div
        role="toolbar"
        aria-label={countText}
        {...(inTopBar ? { "data-zone-band": "" } : {})}
        className={inTopBar ? cx(ZONE_BAND, "flex-wrap gap-2") : "flex min-h-(--row-h) flex-wrap items-center gap-2 rounded-md bg-field pr-0.5 pl-(--pad)"}>
        <span className={cx("text-sm font-medium text-fg", inTopBar && "ps-1.5")} aria-live="polite">
          {countText}
        </span>
        {canSelectAll && (
          <span className="text-sm">
            <Link onPress={() => setAllSelected(true)}>{m.selectAllMatching(nf.format(total))}</Link>
          </span>
        )}
        <Button variant="subtle" size="sm" onPress={clearChecked}>
          {allSelected ? m.clearAllSelection : m.clearSelection}
        </Button>
        <span className="ml-auto">
          <BandContext.Provider value={inTopBar}>
            <ActionBar
              zone="toolbar"
              actions={selectionActions ? selectionActions(checkedRows, allSelected ? "all" : "rows") : []}
              {...(onActionError ? { onError: onActionError } : {})}
              onDone={(a) => {
                clearChecked();
                onActionDone?.(a);
              }}
            />
          </BandContext.Provider>
        </span>
      </div>
    ) : search || filters.length || columnsMenu || sortMenu || settingsActions || (inTopBar && bandActions.some((a) => !a.isHidden)) ? (
      // Sous un `TopBarActionsProvider` (D-575) : bandeau gris de `AppShell contentBar` (D-533), recherche et filtres à
      // gauche, actions du contenu à droite (D-553). Sinon, la barre d'outils habituelle.
      <div
        {...(inTopBar ? { role: "toolbar", "aria-label": title } : {})}
        {...(inTopBar ? { "data-zone-band": "" } : {})}
        className={inTopBar ? cx(ZONE_BAND, "flex-wrap") : "flex flex-wrap items-center gap-2"}>
        {/* 320 px, et jusqu'à 200 px avant que la rangée passe sur deux lignes. */}
        {search && (
          <div className="max-w-80 min-w-0 flex-[1_1_200px] *:w-full *:shrink">
            <SearchInput
            key={searchVersion}
            label={searchLabel}
            onChange={(c) => {
              setQuery(c.text);
              setPage(1);
            }}
            />
          </div>
        )}
        {filters.slice(0, 3).map((f) => (
          <Select
            key={f.id}
            label={f.label}
            hideLabel
            width="sm"
            options={[{ id: "", label: f.allLabel }, ...f.options.map((o) => ({ id: o.id, label: o.label }))]}
            value={activeFilters[f.id] ?? ""}
            onChange={(v) => setFilter(f.id, v)}
          />
        ))}
        {inTopBar && bandActions.some((a) => !a.isHidden) ? (
          <span className="ms-auto flex items-center gap-1">
            {sortMenu}
            {columnsMenu}
            <BandContext.Provider value={true}>
              <ActionBar zone="toolbar" actions={bandActions} subject={title} {...(onActionError ? { onError: onActionError } : {})} {...(onActionDone ? { onDone: onActionDone } : {})} />
            </BandContext.Provider>
          </span>
        ) : sortMenu || columnsMenu || settingsActions ? (
          <span className="ms-auto flex items-center gap-1">
            {sortMenu}
            {columnsMenu}
            {settingsActions}
          </span>
        ) : null}
      </div>
    ) : null;

  let footer: ReactNode = null;
  // Tout est affiché : seulement le compteur (D-175) ; sans compteur ni résumé, pas de pied (D-665).
  const fits = mode === "pages" ? total <= pageSize : shown.length >= total;
  const hasSummary = (summary ?? []).some((part) => typeof part === "string" && part.trim() !== "");
  if (!firstLoad && shown.length > 0 && (count || !fits || hasSummary)) {
    // Choix des lignes par page (D-348) : utile dès que la liste dépasse la plus petite taille.
    const sizeChoice =
      sizes && total > Math.min(...sizes) ? (
        <span className="ml-auto flex items-center gap-2">
          <span aria-hidden>{m.rowsPerPage}</span>
          <Select
            label={m.rowsPerPage}
            hideLabel
            width="xs"
            options={sizes.map((n) => ({ id: String(n), label: nf.format(n) }))}
            value={String(pageSize)}
            onChange={(v) => {
              if (!v) return;
              setStoredSize(Number(v));
              setPage(1);
            }}
          />
        </span>
      ) : null;
    footer = (
      <div className={cx("flex min-h-(--bar-h) flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-1 text-sm text-fg-3 tabular-nums", inSettings ? "mx-(--settings-zone-pad)" : "px-(--pad)")}>
        <span aria-live="polite" className="min-w-0">
          {[
            fits && !count
              ? ""
              : fits
              ? itemName
                ? `${nf.format(total)} ${new Intl.PluralRules(m.locale).select(total) === "one" ? itemName.one : itemName.other}`
                : m.itemCount(nf.format(total))
              : mode === "pages"
                ? m.rangeOf(nf.format((current - 1) * pageSize + 1), nf.format((current - 1) * pageSize + shown.length), nf.format(total))
                : m.shownOf(nf.format(shown.length), nf.format(total)),
            // Résumé de l'app (D-455) : des phrases jointes par « · » ; le pied passe à la ligne entre deux phrases, jamais au milieu.
            ...(summary ?? []).filter((part): part is string => typeof part === "string" && part.trim() !== ""),
          ]
            .filter((part) => part !== "")
            .map((part, i, all) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="whitespace-nowrap">{i < all.length - 1 ? `${part} ·` : part}</span>
            </Fragment>
          ))}
        </span>
        {!fits && mode === "more" && shown.length < total && (
          <Button size="sm" onPress={() => setPage(current + 1)} isPending={remote && isLoading}>
            {m.showMore}
          </Button>
        )}
        {sizeChoice}
        {!fits && mode === "pages" && (
          <div className={cx("flex", !sizeChoice && "ml-auto")}>
            <Pagination page={current} pageCount={pages} onPageChange={setPage} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="socle-box relative flex h-full min-h-0 flex-col font-sans text-md text-fg" data-dragging={showDrop || undefined} {...dropProps}>
      {!inTopBar && !inSettings && (
        <header className="flex flex-wrap items-start gap-3 px-(--pad) pt-(--pad) pb-2">
          <div className="min-w-0 flex-1">
            <h1 className="m-0 text-lg font-heading">{title}</h1>
          </div>
          {headerActions.length > 0 && (
            <ActionBar zone="header" actions={headerActions} subject={title} {...(onActionError ? { onError: onActionError } : {})} {...(onActionDone ? { onDone: onActionDone } : {})} />
          )}
        </header>
      )}
      {/* Sans barre d'outils (chargement, liste vide), les actions des Réglages gardent leur place. */}
      {settingsActions && (firstLoad || isEmpty) && <div className="flex justify-end px-(--settings-zone-pad) pb-2">{settingsActions}</div>}
      {isForbidden ? (
        <EmptyState
          variant="forbidden"
          title={forbidden?.title ?? m.forbiddenList}
          description={forbidden?.description ?? m.forbiddenText}
          {...(onRequestAccess ? { action: <Button variant="primary" onPress={onRequestAccess}>{m.requestAccess}</Button> } : {})}
        />
      ) : isEmpty ? (
        <EmptyState
          title={empty.title}
          {...(empty.description ? { description: empty.description } : {})}
          {...(empty.icon ? { icon: empty.icon } : {})}
          action={<ActionBar zone="empty" actions={actions} {...(onActionError ? { onError: onActionError } : {})} {...(onActionDone ? { onDone: onActionDone } : {})} />}
        />
      ) : (
        inTopBar ? (
          // Sous le bandeau gris, tout est accolé (D-608) : bandeau carré sur toute la largeur, tableau et pied contre
          // lui et contre les bords, sans cadre ni vide.
          <div className="flex min-h-0 flex-1 flex-col">
            {!firstLoad && toolbar && <div className="shrink-0">{toolbar}</div>}
            {stateBar && <div className="shrink-0 border-b border-line ps-5 pe-4 pt-3.5 pb-3">{stateBar}</div>}
            <div data-zone-content="" className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div ref={listRef} className="flex min-h-0 flex-1 flex-col">{list}</div>
              {footer}
            </div>
          </div>
        ) : (
          <>
            {!firstLoad && toolbar && <div className={inSettings ? "px-(--settings-zone-pad) pb-2" : "px-(--pad) py-2"}>{toolbar}</div>}
            {stateBar && <div className={cx("shrink-0 pt-1 pb-3", inSettings ? "px-(--settings-zone-pad)" : "px-(--pad)")}>{stateBar}</div>}
            {/* Dans une rubrique pleine, la marge des autres rubriques (D-671) : rien ne touche les bords. */}
            <div ref={listRef} className={cx("flex min-h-0 flex-1 flex-col", inSettings ? "px-(--settings-zone-pad)" : "px-[calc(var(--pad)-6px)]")}>
              {list}
            </div>
            {footer}
          </>
        )
      )}
      {showDrop && <DropOverlay marker="data-list-page-drop" label={dropLabel ?? m.listPageDropHere} />}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ListPage.displayName = "ListPage";
