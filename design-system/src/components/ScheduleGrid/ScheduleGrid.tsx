/**
 * Frise de planning (D-591) : une colonne de libellés puis une colonne par jour. L'app pose ses en-têtes, ses lignes,
 * ses barres, ses jalons et ses repères ; la grille les place et les dessine. Aucune classe ni style de l'app.
 */
import {
  createContext,
  useContext,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { cx } from "../../lib/cx";

type Rest<T> = Omit<T, "className" | "style">;
type DataProps = { [key: `data-${string}`]: string | number | boolean | undefined };

const GridContext = createContext<{ days: number; labelWidth: number }>({ days: 28, labelWidth: 200 });

const ring = "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-accent";

export interface ScheduleGridProps extends DataProps {
  "aria-label": string;
  /** Nombre de jours montrés : autant de colonnes de même largeur. */
  days: number;
  /** Largeur de la colonne des libellés, en px. Défaut : 200. */
  labelWidth?: number;
  /** La grille se fait glisser pour changer de période : curseur main ; `isPanning` pendant le glisser. */
  pannable?: boolean;
  isPanning?: boolean;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  rootRef?: Ref<HTMLElement>;
  children?: ReactNode;
}

function ScheduleGridRoot({ days, labelWidth = 200, pannable, isPanning, rootRef, children, ...rest }: ScheduleGridProps) {
  return (
    <GridContext.Provider value={{ days, labelWidth }}>
      <section
        {...rest}
        ref={rootRef}
        data-schedule="grid"
        className={cx(
          "relative grid select-none border-t border-line font-sans text-md text-fg",
          pannable && (isPanning ? "cursor-grabbing" : "cursor-grab"),
        )}
        style={{ gridTemplateColumns: `${labelWidth}px repeat(${days}, minmax(0, 1fr))` }}
      >
        {children}
      </section>
    </GridContext.Provider>
  );
}

/** Case en haut à gauche, sur les deux lignes d'en-tête (période et jours). */
function Corner({ children, ...rest }: Rest<HTMLAttributes<HTMLDivElement>> & DataProps) {
  return (
    <div {...rest} className="col-span-1 row-span-2 flex items-center border-b border-line">
      {children}
    </div>
  );
}

/** En-tête d'une période (un mois) sur `span` jours ; `isMonthStart` trace le filet fort du début de mois. */
function Period({ span, isMonthStart, children, ...rest }: Rest<HTMLAttributes<HTMLDivElement>> & DataProps & { span: number; isMonthStart?: boolean }) {
  return (
    <div
      {...rest}
      data-schedule="period"
      className={cx("overflow-hidden whitespace-nowrap border-b border-line px-2 py-2 text-left text-sm text-fg-2", isMonthStart && "border-l border-l-line-strong")}
      style={{ gridColumn: `span ${span}` }}
    >
      {children}
    </div>
  );
}

/** En-tête d'un jour. `scale` : `days` (numéro centré sur fond latéral), `months` (numéro du lundi), `year` (masqué). */
function Day({ scale, isToday, isMonthStart, children, ...rest }: Rest<HTMLAttributes<HTMLDivElement>> & DataProps & { scale: "days" | "months" | "year"; isToday?: boolean; isMonthStart?: boolean }) {
  return (
    <div
      {...rest}
      aria-current={isToday ? "date" : undefined}
      className={cx(
        "text-sm text-fg-2 aria-[current=date]:font-semibold aria-[current=date]:text-danger",
        scale === "days" ? "bg-surface-side py-1 text-center" : scale === "months" ? "overflow-visible whitespace-nowrap py-1 text-left" : "h-0 overflow-hidden p-0",
        isMonthStart && "border-l border-line-strong",
      )}
    >
      {children}
    </div>
  );
}

/** Bande sur toute la largeur : le titre d'un groupe (équipe, produit, tag). */
function Band({ children, ...rest }: Rest<HTMLAttributes<HTMLDivElement>> & DataProps) {
  return (
    <div {...rest} data-schedule="band" className="col-span-full flex items-center gap-2 border-b border-line bg-surface-side px-2 py-1 font-semibold">
      {children}
    </div>
  );
}

/** Ligne vide sur toute la largeur (un `EmptyState` compact). */
function FullRow({ children }: { children: ReactNode }) {
  return <div className="col-span-full">{children}</div>;
}

/**
 * Libellé d'une ligne. Avec `onPress`, toute la case est un bouton (clic, Entrée, Espace). `isSelected` la marque.
 * La case ne déclenche pas le glisser de la grille (`data-schedule="label"`).
 */
function Label({
  isSelected,
  onPress,
  children,
  ...rest
}: Rest<HTMLAttributes<HTMLDivElement>> & DataProps & { isSelected?: boolean; onPress?: () => void }) {
  const base = cx("flex min-w-0 items-center overflow-hidden text-ellipsis whitespace-nowrap border-b border-line px-2 text-sm", isSelected && "bg-row-selected");
  if (!onPress)
    return (
      <div {...rest} data-schedule="label" className={base}>
        {children}
      </div>
    );
  return (
    // biome-ignore lint/a11y/useSemanticElements: case de grille ; un bouton natif ne remplit pas la case.
    <div
      {...rest}
      role="button"
      tabIndex={0}
      data-schedule="label"
      className={cx(base, "cursor-default hover:bg-hover", ring)}
      onClick={onPress}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPress();
      }}
    >
      {children}
    </div>
  );
}

/** Piste des jours d'une ligne : ses cases (`Slot`) puis ses barres (`Bar`). `pool` : filet fort sous la ligne. */
function Track({ variant = "default", isDropTarget, children, ...rest }: Rest<HTMLAttributes<HTMLDivElement>> & DataProps & { variant?: "default" | "pool"; isDropTarget?: boolean }) {
  const { days } = useContext(GridContext);
  return (
    <div
      {...rest}
      data-schedule="track"
      data-variant={variant}
      className={cx("relative grid min-h-8 border-b", variant === "pool" ? "border-line-strong" : "border-line", isDropTarget && "bg-row-selected")}
      style={{ gridColumn: `span ${days}`, gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}
    >
      {children}
    </div>
  );
}

const SLOT_STATUS = {
  working: "",
  "non-working": "bg-surface-side",
  absence: "bg-[color-mix(in_oklch,_var(--warning)_12%,_var(--surface))] forced-colors:border forced-colors:border-dashed forced-colors:border-[CanvasText]",
  "outside-presence": "bg-[repeating-linear-gradient(135deg,transparent_0_4px,var(--line)_4px_5px)]",
} as const;

/** Case d'un jour dans une piste : état du jour et filet de gauche (`week` : lundi ou chaque jour, `month` : 1er). */
function Slot({ column, status = "working", edge = "none", title }: { column: number; status?: keyof typeof SLOT_STATUS; edge?: "none" | "week" | "month"; title?: string }) {
  return (
    <span
      title={title}
      className={cx("row-start-1 min-w-0", edge === "month" ? "border-l border-line-strong" : edge === "week" ? "border-l border-line" : "", SLOT_STATUS[status])}
      style={{ gridColumn: column + 1 }}
    />
  );
}

const BAR_TONE = {
  remaining: "cursor-grab bg-primary text-primary-fg forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-color-adjust-none",
  history: "cursor-default bg-hover text-fg-2 forced-colors:border forced-colors:border-dashed forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:text-[ButtonText]",
  pool: "cursor-grab border border-dashed border-fg-2 bg-surface text-fg forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:text-[ButtonText]",
} as const;

export interface ScheduleBarProps extends Rest<ButtonHTMLAttributes<HTMLButtonElement>>, DataProps {
  /** Premier jour couvert (0 = premier jour montré) et nombre de jours couverts. */
  column: number;
  span: number;
  /** Début et durée dans les jours couverts, en jours (fractions comprises). Défaut : toute la place. */
  offset?: number;
  duration?: number;
  /** `remaining` : travail prévu ; `history` : travail passé ; `pool` : à planifier (tirets). */
  tone?: keyof typeof BAR_TONE;
  /** Finit après son jalon : cadre et coin `--warning`, pour ne pas reposer sur la seule couleur. */
  isLate?: boolean;
  /** Pendant son glisser : estompée au-dessus des autres. */
  isDragging?: boolean;
  /** Barre fine sans texte (échelle des mois ou de l'année). */
  dense?: boolean;
}

/** Barre d'un travail posée sur la piste. Bouton natif : l'app y met son libellé, ses touches et son glisser. */
function Bar({ column, span, offset = 0, duration, tone = "remaining", isLate, isDragging, dense, children, ...rest }: ScheduleBarProps) {
  const length = duration ?? span - offset;
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        "row-start-1 min-h-[22px] min-w-0 self-center overflow-hidden whitespace-nowrap rounded-[2px] text-left font-[inherit] touch-none aria-pressed:z-3 aria-pressed:shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--primary)] forced-colors:aria-pressed:outline-1 forced-colors:aria-pressed:outline-[CanvasText]",
        ring,
        dense ? "min-w-[2px] p-0 text-[0px]" : "px-1 text-xs",
        BAR_TONE[tone],
        isLate &&
          "relative outline-1 -outline-offset-1 outline-warning after:absolute after:top-0 after:right-0 after:size-2 after:bg-warning after:[clip-path:polygon(0_0,100%_0,100%_100%)] after:content-[''] forced-colors:outline-3 forced-colors:outline-double forced-colors:-outline-offset-3 forced-colors:outline-[Mark] forced-colors:after:bg-[Mark] forced-colors:after:forced-color-adjust-none",
        isDragging ? "z-4 opacity-40" : "z-2",
      )}
      style={{
        gridColumn: `${column + 1} / span ${span}`,
        marginLeft: `calc(${(offset / span) * 100}% + 1px)`,
        width: `calc(${(length / span) * 100}% - 2px)`,
      }}
    >
      {children}
    </button>
  );
}

/** Ligne des jalons : libellé puis piste où se posent les `Milestone`. */
function Milestones({ label, trackRef, children }: { label: ReactNode; trackRef?: Ref<HTMLDivElement>; children?: ReactNode }) {
  return (
    <>
      <div className="flex min-h-[30px] items-center border-b border-line px-2 text-sm font-semibold text-fg-2">{label}</div>
      <div ref={trackRef} className="relative col-[2/-1] min-h-[30px] border-b border-line">
        {children}
      </div>
    </>
  );
}

const MILESTONE_ICON = { "on-track": "[&_svg]:text-success", late: "[&_svg]:text-warning", neutral: "[&_svg]:text-fg-2" } as const;

export interface ScheduleMilestoneProps extends Rest<ButtonHTMLAttributes<HTMLButtonElement>>, DataProps {
  /** Jour du jalon (0 = premier jour montré) : le losange se pose au milieu de ce jour. */
  day: number;
  status?: keyof typeof MILESTONE_ICON;
  isSelected?: boolean;
  /** Place jusqu'au jalon suivant, en px : le nom s'y coupe. */
  maxWidth?: number;
  /** Losange seul, sans nom. */
  compact?: boolean;
}

/** Jalon sur la ligne des jalons : losange, nom et alerte, en bouton natif. */
function Milestone({ day, status = "neutral", isSelected, maxWidth, compact, children, ...rest }: ScheduleMilestoneProps) {
  const { days } = useContext(GridContext);
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        "absolute top-1/2 z-4 inline-flex h-7 max-w-[180px] -translate-x-[7px] -translate-y-1/2 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-md border-0 text-sm font-semibold text-fg hover:bg-hover forced-colors:[&_svg]:text-[CanvasText] [&_span]:truncate [&_svg]:shrink-0",
        ring,
        MILESTONE_ICON[status],
        compact ? "pr-0" : "pr-2",
        isSelected ? "bg-hover forced-colors:outline-1 forced-colors:outline-[Highlight] [&_span]:underline" : "bg-surface",
      )}
      style={{ left: `${((day + 0.5) / days) * 100}%`, ...(maxWidth !== undefined && !compact ? { maxWidth } : {}) }}
    >
      {children}
    </button>
  );
}

const MARKER_LINE = { "on-track": "border-l-success", late: "border-l-warning forced-colors:border-l-[Mark]", neutral: "border-l-fg-2" } as const;

/**
 * Repère vertical sur toutes les lignes, au milieu d'un jour : `today` (trait `--danger` sous l'en-tête) ou
 * `milestone` (tirets de la couleur du jalon, pleins s'il est choisi). Calques : repères `z-1`, au-dessus des cases,
 * bandes et lignes ; barres `z-2`, choisie `z-3`, glissée `z-4` : le trait passe derrière le texte des barres.
 */
function Marker({ day, kind, status = "neutral", isSelected, title }: { day: number; kind: "today" | "milestone"; status?: keyof typeof MARKER_LINE; isSelected?: boolean; title?: string }) {
  const { days, labelWidth } = useContext(GridContext);
  const left = `calc(${labelWidth}px + (100% - ${labelWidth}px) * ${(day + 0.5) / days})`;
  return (
    <span
      aria-hidden="true"
      title={title}
      className={cx(
        "pointer-events-none absolute bottom-0",
        kind === "today"
          ? "top-14 z-1 w-0.5 bg-danger"
          : cx("top-8 z-1 w-0 -translate-x-1/2 border-l-2 forced-colors:border-l-[CanvasText]", MARKER_LINE[status], isSelected ? "border-solid opacity-100" : "border-dashed opacity-80"),
      )}
      style={{ left }}
    />
  );
}

export const ScheduleGrid = Object.assign(ScheduleGridRoot, {
  Corner,
  Period,
  Day,
  Band,
  FullRow,
  Label,
  Track,
  Slot,
  Bar,
  Milestones,
  Milestone,
  Marker,
});
ScheduleGridRoot.displayName = "ScheduleGrid";
