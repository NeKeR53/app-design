/*
 * Deux à quatre grands programmes, côte à côte, chacun avec ce qu'il propose. Spec : ProgramCards.spec.md. Décision : D-847.
 * Pas encore prêt, il montre la seule chose à faire : ouvrir son site, taper une commande, réessayer.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { CircleAlert, ExternalArrow, RefreshCw } from "../../icons";
import type { Hue } from "../../lib/hue";
import { ThingTile } from "../../lib/thing";
import { useMessages } from "../../provider/SocleProvider";
import { usePendingPress } from "../BackgroundTasks/taskRows";
import { Button } from "../Button/Button";
import { CopyCommand } from "../CopyCommand/CopyCommand";
import { Skeleton, SkeletonGroup } from "../Skeleton/Skeleton";

export interface ProgramCard {
  id: string;
  label: string;
  /** Son logo ou son icône, dans une tuile de 36 px. */
  icon: ReactNode;
  hue?: Hue;
  version?: string;
  /** `missing` : pas sur l'ordinateur. `setup` : il reste une commande à taper. `unreachable` : il ne répond pas. */
  state: "checking" | "ready" | "missing" | "setup" | "unreachable";
  /** Prêt : ce qu'il propose, en `CheckTiles` `sm`. */
  content?: ReactNode;
  /** Prêt : un réglage de plus, en bas de la carte, aligné d'une carte à l'autre. */
  footer?: ReactNode;
  /** `setup` : la commande à taper. */
  command?: string;
  /** `missing` : ouvrir la page où on le prend. */
  onOpenSite?: () => void;
  /** Vérifier de nouveau. Une promesse garde le bouton en attente. */
  onCheck?: () => void | Promise<unknown>;
}

export interface ProgramCardsProps {
  /** Nom du groupe ; il ne s'écrit pas. */
  label: string;
  programs: readonly ProgramCard[];
}

function Body({ program: p }: { program: ProgramCard }) {
  const m = useMessages();
  const check = usePendingPress(p.onCheck);
  const again = (text: string) =>
    p.onCheck && (
      <Button icon={<RefreshCw size={15} />} isPending={check.isPending} onPress={check.press} aria-label={`${text}, ${p.label}`}>
        {text}
      </Button>
    );
  switch (p.state) {
    case "checking":
      return (
        <>
          <SkeletonGroup label={`${p.label}, ${m.programChecking}`} delay={0}>
            <span className="flex flex-wrap gap-1.5">
              {[84, 96, 78].map((w) => (
                <Skeleton key={w} shape="rect" width={w} height={26} />
              ))}
            </span>
          </SkeletonGroup>
          <span aria-hidden className="text-fg-2">
            {m.programChecking}
          </span>
        </>
      );
    case "ready":
      return (
        <>
          {p.content}
          {p.footer && <div className="flex min-w-0 flex-1 items-end">{p.footer}</div>}
        </>
      );
    case "missing":
      return (
        <>
          <span className="text-fg-2">{m.programAbsent}</span>
          {p.onOpenSite ? (
            <Button icon={<ExternalArrow size={15} />} onPress={p.onOpenSite} aria-label={`${m.programSite}, ${p.label}`}>
              {m.programSite}
            </Button>
          ) : (
            again(m.retry)
          )}
        </>
      );
    case "setup":
      return (
        <>
          <span className="text-fg-2">{m.programSetup}</span>
          {p.command && <CopyCommand command={p.command} />}
          {again(m.programDone)}
        </>
      );
    case "unreachable":
      return (
        <>
          <span className="inline-flex items-center gap-1.5 text-danger">
            <CircleAlert size={15} className="shrink-0" />
            {m.programUnreachable}
          </span>
          {again(m.retry)}
        </>
      );
  }
}

function ProgramCardsView({ label, programs }: ProgramCardsProps) {
  return (
    <ul aria-label={label} className="socle-box m-0 grid w-full min-w-0 list-none grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-3.5 p-0 font-sans text-md text-fg">
      {programs.map((p) => (
        <li key={p.id} data-program={p.id} data-state={p.state} className="flex min-w-0 flex-col items-start gap-4 rounded-lg p-4 shadow-[inset_0_0_0_1px_var(--line)]">
          <div className="flex w-full min-w-0 items-center gap-3">
            <ThingTile icon={p.icon} hue={p.hue} size={36} />
            <span className="min-w-0 flex-1 truncate font-semibold">{p.label}</span>
            {p.version && p.state === "ready" && <span className="shrink-0 text-sm text-fg-2 tabular-nums">{p.version}</span>}
          </div>
          <Body program={p} />
        </li>
      ))}
    </ul>
  );
}

export const ProgramCards: MemoExoticComponent<(props: ProgramCardsProps) => ReactNode> = memo(ProgramCardsView);
ProgramCards.displayName = "ProgramCards";
