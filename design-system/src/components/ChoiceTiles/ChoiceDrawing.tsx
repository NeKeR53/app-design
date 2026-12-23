/*
 * Dessin d'un choix, dans une tuile. Spec : ChoiceTiles.spec.md. Décisions : D-829, D-868.
 * Le dessin dit ce qui change selon le choix ; le nom de la tuile dit le reste. Fixe, sans animation.
 */
import { Fragment, memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";

/** Étape d'un chemin : une icône ; `isAsked` : une question avant d'y aller. */
export interface ChoiceStop {
  icon: ReactNode;
  isAsked?: boolean;
}

export type ChoiceDrawingProps =
  /** Jusqu'où l'élément va seul : lui, puis ses étapes. Trait plein : il passe. « ? » : il demande. */
  | { type: "path"; icon: ReactNode; stops: readonly ChoiceStop[] }
  /** Un écran : la fenêtre ouverte, fermée (en tirets) ou absente ; `mark` reste près de l'heure. */
  | { type: "window"; window: "open" | "closed" | "none"; mark?: ReactNode }
  /** La barre des tâches de Windows : `mark` près de l'heure, ou avec les applications (D-868). */
  | { type: "taskbar"; mark: ReactNode; markAt: "clock" | "apps" }
  /** Ce que le choix donne, en une rangée d'icônes. */
  | { type: "icons"; icons: readonly ReactNode[] }
  /** Une grande icône, ou l'icône de l'app : un `svg` ou une `img`, à la même taille (D-854). */
  | { type: "icon"; icon: ReactNode };

function Path({ icon, stops }: { icon: ReactNode; stops: readonly ChoiceStop[] }) {
  return (
    <span className="flex h-14 items-center px-1">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-fg [&_svg]:size-[18px]">{icon}</span>
      {stops.map((stop, i) => (
        <Fragment key={i}>
          {stop.isAsked ? (
            <span data-asked className="relative mx-1 flex h-5 min-w-6 flex-1 items-center justify-center">
              <span className="absolute inset-x-0 top-1/2 -mt-[1.5px] h-[3px] [background:repeating-linear-gradient(90deg,var(--line-strong)_0_4px,transparent_4px_9px)]" />
              <span className="relative grid size-5 place-items-center rounded-[5px] border-[1.5px] border-fg bg-surface text-sm leading-none font-semibold text-fg">?</span>
            </span>
          ) : (
            <span data-free className="mx-1 h-[3px] min-w-6 flex-1 rounded-full bg-accent" />
          )}
          <span className="grid shrink-0 place-items-center text-fg [&_svg]:size-6">{stop.icon}</span>
        </Fragment>
      ))}
    </span>
  );
}

function Screen({ window, mark }: { window: "open" | "closed" | "none"; mark?: ReactNode }) {
  return (
    <span data-window={window} className="relative block h-28 overflow-hidden rounded-md bg-surface-side shadow-[inset_0_0_0_1px_var(--line-strong)]">
      {window !== "none" && (
        <span className={cx("absolute inset-x-[20%] top-[16%] flex h-[52%] overflow-hidden rounded-[5px]", window === "open" ? "bg-surface shadow-[0_0_0_1px_var(--line-strong)]" : "border-[1.5px] border-dashed border-fg-3")}>
          {window === "open" && <span className="w-[30%] bg-track" />}
        </span>
      )}
      <span className="absolute inset-x-px bottom-px flex h-[22px] items-center justify-center gap-1.5 rounded-b-[5px] border-t border-line-strong bg-surface">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-[11px] rounded-[3px] bg-line-strong" />
        ))}
        {mark && <span className="absolute right-2 grid size-[17px] place-items-center text-fg [&_svg]:size-full">{mark}</span>}
      </span>
    </span>
  );
}

function Taskbar({ mark, markAt }: { mark: ReactNode; markAt: "clock" | "apps" }) {
  return (
    <span data-mark-at={markAt} className="relative block h-28 overflow-hidden rounded-md bg-surface-side shadow-[inset_0_0_0_1px_var(--line-strong)]">
      <span className="absolute inset-x-[20%] top-[11%] flex h-[52%] overflow-hidden rounded-[5px] bg-surface shadow-[0_0_0_1px_var(--line-strong)]">
        <span className="w-[30%] bg-track" />
      </span>
      <span className="absolute inset-x-px bottom-px flex h-[27px] items-center justify-center gap-1.5 rounded-b-[5px] border-t border-line-strong bg-surface">
        <span className="relative grid size-[13px] grid-cols-2 gap-[1.5px]">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="rounded-[1px] bg-fg-3" />
          ))}
          {markAt === "apps" && <span className="absolute top-1/2 right-full mr-2 grid size-[18px] -translate-y-1/2 place-items-center rounded-[5px] bg-fg text-surface [&_svg]:size-[11px]">{mark}</span>}
        </span>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="size-[13px] rounded-[3.5px] bg-line-strong" />
        ))}
        <span className="absolute right-2 flex items-center gap-1.5 text-fg [&_svg]:size-[13px]">
          {markAt === "clock" && mark}
          <span className="h-[3px] w-5 rounded-full bg-fg-3" />
        </span>
      </span>
    </span>
  );
}

function ChoiceDrawingView(props: ChoiceDrawingProps) {
  return (
    <span aria-hidden data-drawing={props.type} className="block w-full min-w-0">
      {props.type === "path" && <Path icon={props.icon} stops={props.stops} />}
      {props.type === "window" && <Screen window={props.window} mark={props.mark} />}
      {props.type === "taskbar" && <Taskbar mark={props.mark} markAt={props.markAt} />}
      {props.type === "icons" && (
        <span className="flex h-16 flex-wrap items-center gap-2 overflow-hidden">
          {props.icons.map((icon, i) => (
            <span key={i} className="grid size-10 place-items-center rounded-lg bg-surface text-accent-text shadow-[inset_0_0_0_1px_var(--line-strong)] [&_svg]:size-5">
              {icon}
            </span>
          ))}
        </span>
      )}
      {props.type === "icon" && <span className="grid size-7 place-items-center text-accent-text [&_img]:size-6 [&_img]:object-contain [&_svg]:size-6">{props.icon}</span>}
    </span>
  );
}

export const ChoiceDrawing: MemoExoticComponent<(props: ChoiceDrawingProps) => ReactNode> = memo(ChoiceDrawingView);
ChoiceDrawing.displayName = "ChoiceDrawing";
