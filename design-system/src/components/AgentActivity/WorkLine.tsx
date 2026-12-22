/*
 * Ligne de travail, interne : `ActivityGroup` et `WorkSummary`. Décision : D-741.
 * 28 px, pour 3 actions comme pour 70. En cours : neuf carrés et l'action. Fini : une icône et un nombre par sorte.
 */
import { memo, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { Bot, Brain, ChevronRight, CircleAlert, FileImage, FileText, Folder, FolderInput, Globe, Pencil, Search, SquareTerminal, Wrench } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import type { WorkMove } from "../WorkSquares/WorkSquares";

export type ActivityKind = "command" | "edit" | "search" | "read" | "list" | "think" | "web" | "image" | "move" | "delegate" | "other";
export type ActivityStatus = "running" | "done" | "error" | "stopped";

export const KIND_ICON = {
  command: SquareTerminal,
  edit: Pencil,
  search: Search,
  read: FileText,
  list: Folder,
  think: Brain,
  web: Globe,
  image: FileImage,
  move: FolderInput,
  delegate: Bot,
  other: Wrench,
} as const;

/** Mouvement des neuf carrés pour chaque sorte d'action (D-740). */
export const KIND_MOVE: Record<ActivityKind, WorkMove> = {
  command: "rise",
  edit: "fill",
  search: "sweep",
  read: "lines",
  list: "lines",
  think: "turn",
  web: "sweep",
  image: "diagonal",
  move: "lines",
  delegate: "columns",
  other: "rise",
};

/** Action comptée sur la ligne : sa sorte et son état. */
export interface WorkCount {
  kind?: ActivityKind;
  status?: ActivityStatus;
}

/** Sortes d'actions dans l'ordre du premier appel, avec leur nombre. */
export function countKinds(items: readonly WorkCount[]): { kind: ActivityKind; count: number }[] {
  const counts = new Map<ActivityKind, number>();
  for (const { kind = "other" } of items) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  return [...counts].map(([kind, count]) => ({ kind, count }));
}

/** Une icône par sorte ; le nombre seulement à partir de deux. Les échecs suivent, en rouge, avec leur mot. */
export const WorkCounts = memo(function WorkCounts({ items }: { items: readonly WorkCount[] }) {
  const m = useMessages();
  const failed = items.filter((item) => item.status === "error").length;
  return (
    <>
      {countKinds(items).map(({ kind, count }) => {
        const Icon = KIND_ICON[kind];
        return (
          <span key={kind} data-work-kind={kind} className="inline-flex shrink-0 items-center gap-[5px]">
            <Icon size={15} />
            {count > 1 && count}
          </span>
        );
      })}
      {failed > 0 && (
        <span className="inline-flex shrink-0 items-center gap-[5px] font-medium text-danger">
          <CircleAlert size={15} />
          {m.activityFailures(failed)}
        </span>
      )}
    </>
  );
});

const line = "socle-box flex h-7 min-w-0 max-w-full items-center gap-3.5 rounded-[6px] px-[7px] text-start text-sm whitespace-nowrap text-fg-2 tabular-nums";

export interface WorkLineProps {
  /** Nom lu : le résumé entier. */
  label: string;
  children: ReactNode;
  /** Sans lui, la ligne ne s'ouvre pas. */
  onToggle?: (() => void) | undefined;
  isOpen?: boolean;
  panelId?: string;
  /** Le travail continue : l'ouvrir ne décroche pas le suivi du relevé. */
  isLive?: boolean;
}

export const WorkLine = memo(function WorkLine({ label, children, onToggle, isOpen = false, panelId, isLive = false }: WorkLineProps) {
  if (!onToggle)
    return (
      <div role="group" aria-label={label} className={cx(line, "-ms-[7px]")}>
        {children}
      </div>
    );
  return (
    <Button
      aria-label={label}
      aria-expanded={isOpen}
      {...(isOpen && panelId ? { "aria-controls": panelId } : {})}
      {...(isLive ? { "data-live": "" } : {})}
      onPress={onToggle}
      className={cx(buttonReset, line, "group/line -ms-[7px] max-w-[calc(100%+14px)] cursor-default data-hovered:bg-hover data-hovered:text-fg", focusRing)}
    >
      {children}
      <Chevron open={isOpen} group="line" />
    </Button>
  );
});

/** Chevron vu au survol, au focus et ouvert : au repos, la ligne ne porte que le travail. */
export const Chevron = memo(function Chevron({ open, group }: { open: boolean; group: "line" | "row" }) {
  return (
    <ChevronRight
      size={13}
      className={cx(
        "-ms-1.5 shrink-0 transition-[transform,opacity] duration-[var(--dur-base)]",
        open ? "rotate-90 opacity-100" : group === "line" ? "opacity-0 group-data-focus-visible/line:opacity-100 group-data-hovered/line:opacity-100" : "opacity-0 group-data-focus-visible/row:opacity-100 group-data-hovered/row:opacity-100",
      )}
    />
  );
});

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
WorkCounts.displayName = "WorkCounts";
WorkLine.displayName = "WorkLine";
Chevron.displayName = "WorkLine.Chevron";
