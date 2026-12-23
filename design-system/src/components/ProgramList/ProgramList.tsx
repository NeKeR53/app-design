/*
 * Les programmes de l'ordinateur dont on a besoin : trouvé, trop ancien, introuvable. Spec : ProgramList.spec.md. Décision : D-847.
 * Ce qui manque se répare sous sa ligne : la commande à copier, puis « C'est fait ».
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { CircleAlert, Folder, RefreshCw, RotateCcw, SquareTerminal } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { usePendingPress } from "../BackgroundTasks/taskRows";
import { Button } from "../Button/Button";
import { CopyCommand } from "../CopyCommand/CopyCommand";
import { IconButton } from "../IconButton/IconButton";
import { Skeleton } from "../Skeleton/Skeleton";

export interface Program {
  id: string;
  /** Le nom qu'on tape : « ffmpeg ». */
  label: string;
  state: "checking" | "ready" | "outdated" | "missing";
  /** Version trouvée. */
  version?: string;
  /** Version qu'il faut (`outdated`). */
  needed?: string;
  /** Ce qui l'installe ou le met à jour, à copier. */
  command?: string;
  /** Le chercher de nouveau : « C'est fait ». Une promesse garde le bouton en attente. */
  onCheck?: () => void | Promise<unknown>;
  /** Le montrer soi-même, s'il est introuvable. */
  onChoose?: () => void;
  /** Il a été choisi à la main : revenir à celui de l'ordinateur. */
  onReset?: () => void;
}

export interface ProgramListProps {
  /** Nom de la liste ; il ne s'écrit pas. */
  label: string;
  programs: readonly Program[];
}

function ProgramRowView({ program: p }: { program: Program }) {
  const m = useMessages();
  const check = usePendingPress(p.onCheck);
  const isBroken = p.state === "missing" || p.state === "outdated";
  return (
    <li data-program={p.id} data-state={p.state} className="flex min-w-0 flex-col gap-2">
      <div className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-3 gap-y-1" aria-busy={p.state === "checking" || undefined}>
        <SquareTerminal size={16} className="shrink-0 text-fg-2" />
        <span className="font-mono text-sm font-semibold">{p.label}</span>
        {p.state === "checking" && (
          <>
            <Skeleton width={64} />
            <span className="sr-only">{m.programChecking}</span>
          </>
        )}
        {p.state === "ready" && p.version && <span className="text-sm text-fg-2 tabular-nums">{p.version}</span>}
        {p.state === "ready" && p.onReset && (
          <span className="inline-flex items-center gap-1 text-sm text-fg-2">
            {m.programChosen}
            <IconButton icon={<RotateCcw size={15} />} label={m.programReset} onPress={p.onReset} />
          </span>
        )}
        {isBroken && (
          <span className="inline-flex items-center gap-1.5 text-sm text-danger">
            <CircleAlert size={15} className="shrink-0" />
            {p.state === "outdated" ? m.programOutdated(p.version ?? "?", p.needed ?? "?") : m.programMissing}
          </span>
        )}
      </div>
      {isBroken && (
        <div className="flex min-w-0 flex-wrap items-center gap-2 pl-7">
          {p.command && <CopyCommand command={p.command} />}
          {p.onCheck && (
            <Button icon={<RefreshCw size={15} />} isPending={check.isPending} onPress={check.press} aria-label={`${m.programDone}, ${p.label}`}>
              {m.programDone}
            </Button>
          )}
          {p.state === "missing" && p.onChoose && (
            <Button icon={<Folder size={15} />} onPress={p.onChoose} aria-label={`${m.programChoose}, ${p.label}`}>
              {m.programChoose}
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

const ProgramRow: MemoExoticComponent<(props: { program: Program }) => ReactNode> = memo(ProgramRowView);
ProgramRow.displayName = "ProgramList.Row";

function ProgramListView({ label, programs }: ProgramListProps) {
  return (
    <ul aria-label={label} className="socle-box m-0 flex w-full min-w-0 list-none flex-col gap-3.5 p-0 font-sans text-md text-fg">
      {programs.map((p) => (
        <ProgramRow key={p.id} program={p} />
      ))}
    </ul>
  );
}

export const ProgramList: MemoExoticComponent<(props: ProgramListProps) => ReactNode> = memo(ProgramListView);
ProgramList.displayName = "ProgramList";
