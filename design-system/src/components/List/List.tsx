/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : List.spec.md. Décisions : D-068 à D-070, D-084 à D-087, D-517 (réordonner).
 */
import { RowActions } from "../../lib/rowActivity";
import { memo, type MemoExoticComponent, type ReactNode, useRef } from "react";
import type { Key, Selection } from "react-aria-components";
import { GridList, GridListHeader, GridListItem, GridListSection } from "react-aria-components/GridList";
import { DropIndicator, useDragAndDrop } from "react-aria-components/useDragAndDrop";
import { ListLayout, Virtualizer } from "react-aria-components/Virtualizer";
import { Button } from "react-aria-components/Button";
import { Checkbox } from "react-aria-components/Checkbox";
import { buttonReset, cx, focusRing, insetFocusRing } from "../../lib/cx";
import { useArrival } from "../../lib/listMotion";
import { ErrorBanner, highlight, LoadError, NoResults, ReloadBar, RetryButton, type ResultsStateProps } from "../../lib/results";
import { Check, CircleHelp, GripVertical } from "../../icons";
import { IconButton } from "../IconButton/IconButton";
import { DropdownMenu, useRowMenu } from "../DropdownMenu/DropdownMenu";
import { useMessages } from "../../provider/SocleProvider";
import { Tooltip } from "../Tooltip/Tooltip";
import { Badge, type StatusTone } from "../Badge/Badge";
import { Skeleton as Bar, SkeletonGroup } from "../Skeleton/Skeleton";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";
import type { TableRowAction } from "../Table/Table";
import { Toggle } from "../Toggle/Toggle";
import { offscreenSection } from "../../lib/offscreen";

export interface ListItemData {
  id: string;
  title: string;
  subtitle?: string;
  /** Méta courte à droite de la ligne 1 (date, montant). */
  meta?: string;
  /** Pastille de statut à droite de la ligne 2. */
  status?: { label: string; tone: StatusTone };
  /** Point de non-lu, à la place du statut (D-044). */
  unread?: boolean;
  /** Visuel : icône, initiales ou image, selon le type choisi pour la liste (D-069). */
  visual?: ReactNode;
  /**
   * Aide de l'élément (D-664) : une ou deux phrases, montrées dans l'info-bulle d'un bouton « ? » placé juste après le
   * titre. Au survol et au focus clavier ; nom accessible « À propos de <titre> ».
   */
  help?: string;
  /**
   * Élément discret (D-664) : titre et visuel en `--fg-3`, sous-titre en `--fg-3` ; pour un élément offert mais pas
   * retenu (une fonctionnalité non utilisée, un droit non accordé). Il reste lisible, sélectionnable et actif.
   */
  muted?: boolean;
}

/**
 * Action toujours visible au bout d'un élément (D-664) : un bouton-icône (`IconButton`), nommé par `label`, qui sert
 * l'élément selon son état (régler ce qui est retenu, ajouter ce qui ne l'est pas). Un clic ne sélectionne pas
 * l'élément et n'appelle pas `onAction`.
 */
export interface ListItemAction {
  icon: ReactNode;
  /** Nom accessible et texte de l'info-bulle : « Régler la mémoire », « Ajouter la mémoire ». */
  label: string;
  onPress: () => void;
  isDisabled?: boolean;
}

/** Interrupteur d'un élément (D-491) : un réglage de l'élément qui s'applique tout de suite. */
export interface ListItemToggle {
  /** Nom accessible de l'interrupteur, par exemple « Activer Relevé du matin ». */
  label: string;
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
  isDisabled?: boolean;
}

export interface ListGroup {
  id: string;
  title: string;
  items: ListItemData[];
}

export interface ListProps extends ResultsStateProps {
  /** Nom accessible de la liste. */
  label: string;
  /** Éléments, ou `groups` pour des groupes avec en-tête collé (D-070). */
  items?: ListItemData[];
  groups?: ListGroup[];
  /** Trait `--line` entre les éléments (D-064). `false` pour une courte liste dans une section (étapes d'un plan) ; elle s'aligne alors sur le bord du contenu, sans retrait (D-400). */
  dividers?: boolean;
  /**
   * Nombre de lignes de texte par élément (D-646). `one` (défaut) : le sous-titre suit le titre sur la même ligne, en
   * `--fg-3`, et se coupe le premier, texte complet en info-bulle ; le statut et la méta restent à droite. `two` : le
   * sous-titre et le statut passent sur une deuxième ligne (D-068).
   */
  lines?: "one" | "two";
  /** Type de visuel à gauche, le même pour toute la liste (D-069). */
  leading?: "icon" | "avatar" | "thumbnail";
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  /** Ouverture (double-clic ou Entrée), dans une vue fermable (D-021). */
  onAction?: (id: string) => void;
  /** Deux actions au plus, au survol, à la place de la méta (D-066). */
  itemActions?: (item: ListItemData) => TableRowAction[];
  /**
   * Interrupteur au bout de l'élément, toujours visible (D-491) : activer ou suspendre l'élément. Le clic sur
   * l'interrupteur ne sélectionne pas l'élément et n'appelle pas `onAction`. `undefined` : pas d'interrupteur pour cet
   * élément (sa place reste vide).
   */
  itemToggle?: (item: ListItemData) => ListItemToggle | undefined;
  /**
   * Bouton-icône toujours visible au bout de l'élément (D-664), avant l'interrupteur s'il y en a un. `undefined` : pas
   * de bouton pour cet élément (sa place reste gardée, les boutons restent alignés). Un tableau pose deux boutons au
   * plus, côte à côte (D-667) : la place gardée est celle de l'élément qui en a le plus.
   */
  itemAction?: (item: ListItemData) => ListItemAction | ListItemAction[] | undefined;
  /**
   * Réordonner (D-517) : une poignée au début de chaque élément, au survol et au focus ; souris, doigt et clavier
   * (Entrée saisit, flèches, Entrée dépose, Échap annule). L'app range ses éléments et les rend dans le nouvel ordre.
   */
  onMove?: (ids: string[], target: { id: string; position: "before" | "after" }) => void;
  /**
   * Glisser vers une autre zone (D-589) : les éléments se glissent, par la même poignée, vers un composant qui accepte
   * ce type (`TreeView` `dropType`). Un élément sélectionné emmène toute la sélection ; la zone reçoit les `id`.
   */
  dragType?: string;
  /** Pied : « n sur N » et « Afficher plus » (layout-rules, ListPage). */
  totalCount?: number;
  onLoadMore?: () => void;
}

const VISUAL = {
  icon: "w-4 text-fg-2",
  avatar: "size-8 rounded-full bg-field text-xs font-semibold text-fg overflow-hidden",
  thumbnail: "size-10 rounded-md bg-field text-fg-3 overflow-hidden",
} as const;

/** Seuil de virtualisation (D-475). */
const VIRTUAL_FROM = 100;

function MaybeVirtual({ virtual, estimatedRowHeight, children }: { virtual: boolean; estimatedRowHeight: number; children: ReactNode }) {
  if (!virtual) return <>{children}</>;
  return (
    <Virtualizer layout={ListLayout} layoutOptions={{ estimatedRowHeight }}>
      {children}
    </Virtualizer>
  );
}

function ListView({
  label,
  items,
  groups,
  leading,
  lines = "one",
  dividers = true,
  selectionMode = "single",
  selectedKeys,
  onSelectionChange,
  onAction,
  itemActions,
  itemToggle,
  itemAction,
  totalCount,
  onLoadMore,
  onMove,
  dragType,
  isLoading,
  hasError,
  onRetry,
  updatedAt,
  searchTerms,
  onClearSearch,
}: ListProps) {
  const m = useMessages();
  const all = groups ? groups.flatMap((g) => g.items) : (items ?? []);
  const boxRef = useRef<HTMLDivElement>(null);
  useArrival(boxRef, all.length > 0);
  // Boutons toujours visibles (D-664, D-667) : la colonne garde la place de l'élément qui en a le plus (deux au plus).
  const actionsOfItem = (it: ListItemData): ListItemAction[] => {
    const value = itemAction?.(it);
    return value === undefined ? [] : (Array.isArray(value) ? value : [value]).slice(0, 2);
  };
  const actionSlots = itemAction ? Math.max(1, ...all.map((it) => actionsOfItem(it).length)) : 0;
  const terms = searchTerms?.filter(Boolean) ?? [];
  // Une ligne par élément par défaut (D-646) ; deux seulement sur demande, et si un élément a un sous-titre.
  const twoLines = lines === "two" && all.some((i) => i.subtitle);
  // Au-delà de VIRTUAL_FROM éléments sans groupes, seuls les éléments visibles existent dans la page (D-475) ; les
  // hauteurs sont estimées puis mesurées. Les listes groupées restent natives : leurs en-têtes restent collés.
  const virtual = !groups && all.length > VIRTUAL_FROM;
  const firstLoad = isLoading && all.length === 0;
  const empty = !isLoading && !hasError && all.length === 0 && terms.length > 0;

  // Clic droit ou appui long sur tactile : le menu « … » de la ligne (D-066, D-007).
  const { rowMenuProps } = useRowMenu();
  // Réordonner (D-517) : glisser-déposer de React Aria, entre les éléments seulement.
  const byId = new Map(all.map((i) => [i.id, i]));
  // Glisser vers une autre zone (D-589) : chaque élément porte aussi son `id` sous `dragType`.
  const draggable = Boolean(onMove || dragType);
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) =>
      [...keys].map((k) => ({
        "text/plain": byId.get(String(k))?.title ?? String(k),
        ...(dragType ? { [dragType]: String(k) } : {}),
      })),
    ...(onMove
      ? {
          onReorder: (e) => {
            if (e.target.dropPosition === "on") return;
            onMove([...e.keys].map(String), { id: String(e.target.key), position: e.target.dropPosition });
          },
          renderDropIndicator: (target) => <DropIndicator target={target} className="relative h-0 outline-none data-drop-target:before:absolute data-drop-target:before:inset-x-0 data-drop-target:before:-top-px data-drop-target:before:h-0.5 data-drop-target:before:bg-accent" />,
        }
      : {}),
    isDisabled: !draggable,
  });

  const renderItem = (it: ListItemData) => {
    const toggle = itemToggle?.(it);
    const actions = actionsOfItem(it);
    // Élément discret (D-664) : titre et sous-titre en --fg-3.
    const titleTone = it.muted ? "text-fg-3 group-data-selected/item:text-fg-2" : "text-fg";
    const help = it.help ? (
      <Tooltip content={it.help}>
        <Button
          aria-label={m.aboutItem(it.title)}
          className={cx(buttonReset, "-my-1 inline-grid size-[22px] shrink-0 cursor-default place-items-center rounded-sm text-fg-3 data-hovered:bg-hover data-hovered:text-fg [&>svg]:size-3.5", focusRing)}
        >
          <CircleHelp />
        </Button>
      </Tooltip>
    ) : null;
    return (
    <GridListItem
      key={it.id}
      id={it.id}
      textValue={it.title}
      className={cx(
        // Traits horizontaux, sans rayon (D-068) ; sélection fixe au survol (D-039).
        "group/item flex cursor-default items-center gap-3 outline-none",
        // Sans trait, la liste est posée dans une section : elle s'aligne sur son contenu, sans retrait (D-400).
        // Le fond du survol déborde de 8 px de chaque côté, aux coins arrondis : le texte ne touche pas son bord (D-542).
        // Dans une section accolée, la marge de la page : le texte tombe sous le titre (D-666).
        dividers ? "border-b border-line px-[var(--joined-pad,12px)]" : "rounded-md px-2",
        twoLines ? "min-h-(--row2-h) py-1.5" : "min-h-(--row-h)",
        // Sur tactile, 44 px au moins (List.spec.md, Taille d'écran).
        "pointer-coarse:min-h-11",
        "data-hovered:bg-hover data-selected:bg-row-selected data-selected:data-hovered:bg-row-selected",
        insetFocusRing,
      )}
    >
      {draggable && (
        // Poignée au début de l'élément, visible au survol et au focus (D-517), comme DragHandle (D-492).
        <Button
          slot="drag"
          aria-label={m.moveItem(it.title)}
          className={cx(buttonReset, "-ml-1.5 inline-grid size-[22px] shrink-0 cursor-grab place-items-center rounded-sm text-fg-3 opacity-0 group-data-focus-visible/item:opacity-100 group-data-hovered/item:opacity-100 data-focus-visible:opacity-100 data-hovered:bg-hover data-hovered:text-fg pointer-coarse:opacity-100 [&>svg]:size-3.5", focusRing)}
        >
          <GripVertical />
        </Button>
      )}
      {selectionMode === "multiple" && (
        <Checkbox slot="selection" className="group/cb invisible inline-grid size-4 shrink-0 place-items-center rounded-sm border-[1.5px] border-fg-3 bg-surface text-accent-fg group-data-hovered/item:visible group-data-focus-visible/item:visible data-selected:visible data-selected:border-accent data-selected:bg-accent pointer-coarse:visible">
          {({ isSelected }) => isSelected && <Check size={12} />}
        </Checkbox>
      )}
      {leading && (
        <span className={cx("inline-grid shrink-0 place-items-center", VISUAL[leading], !twoLines && leading !== "icon" && "size-6", it.muted && "text-fg-3 opacity-70")}>
          {it.visual}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        {/* Ligne du titre : hauteur fixe d'une ligne de texte (h-lh). Les actions de 22 px qui apparaissent au
            survol, au focus ou à la sélection ne la font pas grandir (D-368, D-379). */}
        <span className="flex h-lh min-w-0 items-center gap-2">
          {twoLines || !it.subtitle ? (
            <span className="flex min-w-0 flex-1 items-center gap-1">
              <OverflowTooltip text={it.title} textClass={cx("min-w-0 truncate", help ? "flex-[0_1_auto]" : "flex-1", titleTone)}>
                {highlight(it.title, terms)}
              </OverflowTooltip>
              {help}
            </span>
          ) : (
            // Une seule ligne (D-646) : le titre garde sa place, le sous-titre le suit et se coupe le premier.
            <span className="flex min-w-0 flex-1 items-baseline gap-2">
              <OverflowTooltip text={it.title} textClass={cx("block min-w-0 flex-[0_1_auto] truncate", titleTone)}>
                {highlight(it.title, terms)}
              </OverflowTooltip>
              {help}
              <OverflowTooltip text={it.subtitle} textClass="block min-w-0 flex-[1_1_0%] truncate text-sm text-fg-3 group-data-selected/item:text-fg-2">
                {highlight(it.subtitle, terms)}
              </OverflowTooltip>
            </span>
          )}
          {!twoLines &&
            (it.unread ? (
              <span role="img" aria-label={m.unread} className="size-2 shrink-0 rounded-full bg-highlight" />
            ) : (
              it.status && <Badge tone={it.status.tone}>{it.status.label}</Badge>
            ))}
          {it.meta && (
            <span className={cx("shrink-0 text-sm text-fg-3 tabular-nums group-data-selected/item:text-fg-2", itemActions && "group-data-focus-visible/item:hidden group-data-hovered/item:hidden group-data-selected/item:hidden group-data-menu-open/item:hidden")}>
              {it.meta}
            </span>
          )}
          {itemActions && <ItemActions actions={itemActions(it).slice(0, 2)} />}
        </span>
        {twoLines && (
          <span className="flex min-w-0 items-center gap-2 text-sm">
            <OverflowTooltip text={it.subtitle ?? ""} textClass="min-w-0 flex-1 truncate text-fg-2">
              {highlight(it.subtitle ?? "", terms)}
            </OverflowTooltip>
            {it.unread ? (
              <span role="img" aria-label={m.unread} className="size-2 shrink-0 rounded-full bg-highlight" />
            ) : (
              it.status && <Badge tone={it.status.tone}>{it.status.label}</Badge>
            )}
          </span>
        )}
      </span>
      {/* Interrupteur au bout de la ligne, centré sur la hauteur, hors des actions au survol (D-491).
          La place reste gardée pour un élément sans interrupteur : les colonnes restent alignées. */}
      {/* Bouton toujours visible au bout de la ligne (D-664), place gardée comme l'interrupteur. */}
      {itemAction && (
        <span className={cx("inline-flex h-(--icon-btn) shrink-0 items-center justify-end gap-1", actionSlots > 1 ? "w-[calc(var(--icon-btn)*2_+_4px)]" : "w-(--icon-btn)")}>
          {actions.map((action) => (
            <IconButton key={action.label} icon={action.icon} label={action.label} onPress={action.onPress} tooltipPlacement="start" {...(action.isDisabled ? { isDisabled: true } : {})} />
          ))}
        </span>
      )}
      {itemToggle && (
        <span className="inline-flex w-[30px] shrink-0 items-center">
          {toggle && (
            <Toggle hideLabel isSelected={toggle.isSelected} onChange={toggle.onChange} {...(toggle.isDisabled ? { isDisabled: true } : {})}>
              {toggle.label}
            </Toggle>
          )}
        </span>
      )}
    </GridListItem>
    );
  };

  return (
    <div
      ref={boxRef}
      // Repère d'une liste à traits (les Réglages ne l'accolent plus, D-671).
      {...(dividers ? { "data-edge-content": "" } : {})}
      className="socle-box relative flex min-h-0 flex-1 flex-col font-sans text-md text-fg"
      {...rowMenuProps}
    >
      {isLoading && all.length > 0 && <ReloadBar />}
      {hasError && all.length > 0 && <ErrorBanner onRetry={onRetry} updatedAt={updatedAt} />}
      {hasError && all.length === 0 ? (
        <LoadError onRetry={onRetry} />
      ) : firstLoad ? (
        <Skeleton twoLines />
      ) : empty ? (
        <NoResults terms={terms} onClearSearch={onClearSearch} />
      ) : (
        <MaybeVirtual virtual={virtual} estimatedRowHeight={twoLines ? 52 : 34}>
        <GridList
          aria-label={label}
          aria-busy={isLoading || undefined}
          selectionMode={selectionMode}
          selectionBehavior="replace"
          {...(selectedKeys ? { selectedKeys } : {})}
          {...(onSelectionChange ? { onSelectionChange: (k: Selection) => onSelectionChange(k === "all" ? new Set(all.map((i) => i.id)) : k) } : {})}
          {...(onAction ? { onAction: (k: Key) => onAction(String(k)) } : {})}
          {...(draggable ? { dragAndDropHooks } : {})}
          className={cx("min-h-0 flex-1 overflow-auto outline-none data-drop-target:outline-none", !dividers && "-mx-2", virtual && "max-h-dvh")}
        >
          {groups
            ? groups.map((g) => (
                <GridListSection key={g.id} id={g.id} aria-label={g.title} className={offscreenSection}>
                  {/* En-tête de groupe collé en haut, sans chevron (D-070). */}
                  <GridListHeader className="sticky top-0 z-[1] bg-surface px-[var(--joined-pad,12px)] pt-3 pb-1 text-sm text-fg-3">{g.title}</GridListHeader>
                  {g.items.map(renderItem)}
                </GridListSection>
              ))
            : all.map(renderItem)}
        </GridList>
        </MaybeVirtual>
      )}
      {totalCount !== undefined && all.length > 0 && (
        <div className="flex items-center gap-3 px-[var(--joined-pad,12px)] py-3 text-sm text-fg-3 tabular-nums" aria-live="polite">
          {m.countOf(all.length, totalCount)}
          {onLoadMore && all.length < totalCount && <RetryButton onRetry={onLoadMore}>{m.showMore}</RetryButton>}
        </div>
      )}
    </div>
  );
}

/** Actions d'un élément, au survol, au focus ou à la sélection (D-066). Usage interne : List, grille de ListPage. */
export function ItemActions({ actions }: { actions: TableRowAction[] }) {
  return (
    // Visibles aussi tant que leur menu est ouvert : il reste ancré à « … » (appui long, clic droit).
    <RowActions whenSelected className="hidden shrink-0 gap-0.5 group-data-focus-visible/item:flex group-data-hovered/item:flex group-data-selected/item:flex group-data-menu-open/item:flex">
      {actions.map((a) => {
        const button = (
          <Tooltip content={a.label}>
            <Button
              aria-label={a.label}
              {...(a.menu ? { "data-row-menu": "" } : {})}
              {...(a.onPress ? { onPress: a.onPress } : {})}
              className={cx(buttonReset, "inline-grid size-[22px] place-items-center rounded-sm text-fg-2 data-hovered:bg-selected data-hovered:text-fg [&>svg]:size-3.5", focusRing)}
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
          <span key={a.label}>{button}</span>
        );
      })}
    </RowActions>
  );
}

function Skeleton({ twoLines }: { twoLines: boolean }) {
  return (
    <SkeletonGroup delay={0}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className={cx("flex flex-col justify-center gap-2 border-b border-line px-[var(--joined-pad,12px)]", twoLines ? "min-h-(--row2-h)" : "min-h-(--row-h)")}>
          <Bar width={`${40 + ((i * 7) % 25)}%`} />
          {twoLines && <Bar width={`${24 + ((i * 3) % 10)}%`} />}
        </div>
      ))}
    </SkeletonGroup>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const List: MemoExoticComponent<(props: ListProps) => ReactNode> = memo(ListView);
List.displayName = "List";
ItemActions.displayName = "ItemActions";
