/*
 * Pastilles d'état : l'état d'un élément d'un coup d'œil, sur une rangée (CI, version, qualité, environnements).
 * Spec : StatusTiles.spec.md. Décision : D-540.
 */
import { cx } from "../../lib/cx";
import { AlertTriangle, Check, Minus, X } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import type { SocleMessages } from "../../i18n/messages";

/** Verdict d'une pastille : la couleur et l'icône le portent ensemble, jamais la couleur seule. */
export type StatusTileTone = "success" | "warning" | "danger" | "neutral";

export interface StatusTile {
  id: string;
  /** Libellé court, toujours visible : « CI », « v1.8.2 », « Qualité ». */
  label: string;
  tone: StatusTileTone;
  /** Détail de l'état : info-bulle et fin du nom accessible (« Pipeline #42 réussi il y a 3 min »). */
  detail?: string;
  /** Largeur : `sm` 72 px, `md` 84 px (défaut). Les mêmes pastilles s'alignent d'une carte à l'autre. */
  size?: "sm" | "md";
  /** Libellé technique (tag, version) : chasse fixe. */
  mono?: boolean;
  /** Travail en cours (exécution, déploiement) : point `--running` dans le coin, et ce texte dans le nom. */
  running?: string;
}

/** Un segment par environnement, de largeur égale. `none` : rien de livré. */
export interface StatusSegment {
  id: string;
  /** Nom de l'environnement. */
  name: string;
  tone: StatusTileTone | "none";
  /** État dans l'environnement : « à jour », « 2.4.1, en retard ». */
  label: string;
}

export interface StatusTilesProps {
  tiles: ReadonlyArray<StatusTile>;
  /** Segments qui prennent la place restante, après les pastilles : un par environnement. */
  segments?: { label: string; items: ReadonlyArray<StatusSegment> };
}

/** Mot caché qui dit le verdict, pour la lecture d'écran (la couleur ne compte pas). Dans la langue des libellés (D-640). */
const WORD: Record<StatusTileTone, keyof SocleMessages> = {
  success: "statusTileSuccess",
  warning: "statusTileWarning",
  danger: "statusTileDanger",
  neutral: "statusTileNeutral",
};
const ICON = { success: Check, warning: AlertTriangle, danger: X, neutral: Minus } as const;

/** Fond teinté à 14 % du ton (comme les pastilles de D-468), icône dans le ton, libellé `--fg` : contraste gardé. */
const TILE_TONE: Record<StatusTileTone, string> = {
  success: "bg-[color-mix(in_oklch,var(--success)_14%,transparent)] [&>svg]:text-success",
  warning: "bg-[color-mix(in_oklch,var(--warning)_16%,transparent)] [&>svg]:text-warning",
  danger: "bg-[color-mix(in_oklch,var(--danger)_14%,transparent)] [&>svg]:text-danger",
  neutral: "bg-field text-fg-3",
};

/** Segment plein du ton ; en couleurs forcées, un motif par ton (plein, hachuré, bord épais, pointillé). */
const SEGMENT_TONE: Record<StatusSegment["tone"], string> = {
  success: "bg-[color-mix(in_oklch,var(--success)_80%,var(--surface))] forced-colors:bg-[CanvasText]",
  warning:
    "bg-[color-mix(in_oklch,var(--warning)_80%,var(--surface))] forced-colors:bg-[repeating-linear-gradient(45deg,CanvasText_0_2px,Canvas_2px_4px)]",
  danger: "bg-[color-mix(in_oklch,var(--danger)_80%,var(--surface))] forced-colors:border-[3px]",
  neutral: "bg-field forced-colors:border-dotted",
  none: "bg-field forced-colors:border-dotted",
};

/** Rangée de pastilles d'état, puis segments d'environnement facultatifs. Statique : un statut se lit, il ne s'ouvre pas. */
export function StatusTiles({ tiles, segments }: StatusTilesProps) {
  const m = useMessages();
  const shown = segments ? (segments.items.length ? segments.items : null) : undefined;
  const segmentDetail = shown ? shown.map(({ name, label }) => m.statusTileState(name, label)).join(", ") : "";
  return (
    <div className="socle-status-tiles flex min-w-0 gap-[5px] font-sans">
      {tiles.map(({ id, label, tone, detail, size = "md", mono, running }) => {
        const Icon = ICON[tone];
        const extra = running ? ` · ${running}` : "";
        return (
          <span
            key={id}
            role="img"
            data-tone={tone}
            title={detail ? `${detail}${extra}` : undefined}
            aria-label={`${m.statusTileState(label, m[WORD[tone]] as string)}${extra}${detail ? `. ${detail}` : ""}`}
            className={cx(
              "relative box-border inline-flex h-8 min-w-0 shrink-0 items-center justify-center gap-[5px] rounded-sm px-1.5 text-xs font-semibold whitespace-nowrap text-fg",
              "forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText]",
              size === "sm" ? "basis-[72px]" : "basis-[84px]",
              TILE_TONE[tone],
            )}>
            <Icon size={15} />
            <span className={cx("min-w-0 truncate", mono && "font-mono")}>{label}</span>
            {running ? (
              <i
                aria-hidden
                className="absolute top-[3px] right-[3px] size-[7px] rounded-full bg-running shadow-[0_0_0_2px_color-mix(in_oklch,var(--running)_25%,transparent)] motion-safe:animate-pulse forced-colors:bg-[Highlight]"
              />
            ) : null}
          </span>
        );
      })}
      {segments ? (
        <span
          role="img"
          aria-label={`${segments.label} · ${segmentDetail || m.statusTileNoEnvironment}`}
          title={segmentDetail || undefined}
          className="flex h-8 min-w-0 flex-1 basis-0 gap-[3px]">
          {(shown ?? [{ id: "aucun", name: segments.label, tone: "none" as const, label: m.statusTileNoEnvironment }]).map(
            ({ id, tone }) => (
              <span
                key={id}
                data-tone={tone}
                className={cx(
                  "box-border min-w-0 flex-1 basis-0 rounded-sm forced-colors:border forced-colors:border-solid forced-colors:border-[CanvasText] forced-colors:forced-color-adjust-none",
                  SEGMENT_TONE[tone],
                )}
              />
            ),
          )}
        </span>
      ) : null}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
StatusTiles.displayName = "StatusTiles";
