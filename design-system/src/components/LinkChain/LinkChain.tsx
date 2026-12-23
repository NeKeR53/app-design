/*
 * Points reliés, de la source à l'arrivée. Spec : LinkChain.spec.md. Décision : D-839.
 * Un lien est plein d'accent quand ses deux points marchent. Une étape peut avoir plusieurs entrées, l'une sous l'autre.
 */
import { Fragment, memo, type MemoExoticComponent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { IconButton } from "../IconButton/IconButton";

export interface ChainPoint {
  id: string;
  /** « Votre micro ». */
  label: string;
  /** Icône, ou l'icône de l'app : un `svg` ou une `img`, à la même taille (D-854). */
  icon: ReactNode;
  /** `on` (défaut) : il marche. `off` : coupé. `missing` : pas là, en tirets. `error` : en panne. */
  state?: "on" | "off" | "missing" | "error";
  /** Le point est un bouton : « Ajouter un disque ». */
  onPress?: () => void;
  /** Petit bouton du point : « Changer de disque ». */
  action?: { label: string; icon: ReactNode; onPress: () => void };
}

export interface LinkChainProps {
  /** Ce que montre la chaîne, en une phrase, états compris : elle remplace le dessin pour un lecteur d'écran. */
  label: string;
  /** De la source à l'arrivée, 2 à 4 étapes. Un tableau : plusieurs entrées, 3 au plus. */
  steps: readonly (ChainPoint | readonly ChainPoint[])[];
  /** Quelque chose passe en ce moment : les liens avancent. */
  isActive?: boolean;
}

const isOn = (point: ChainPoint) => (point.state ?? "on") === "on";
const listOf = (step: ChainPoint | readonly ChainPoint[]): readonly ChainPoint[] => ("id" in step ? [step] : step);

function Point({ point }: { point: ChainPoint }) {
  const state = point.state ?? "on";
  const face = (
    <>
      <span
        aria-hidden
        className={cx(
          "grid size-16 place-items-center rounded-lg [&_img]:size-7 [&_img]:object-contain [&_svg]:size-7",
          state === "missing" && "border-[1.5px] border-dashed border-fg-3 text-fg-2 group-data-hovered/point:border-accent-text group-data-hovered/point:text-accent-text",
          state === "error" && "bg-soft text-danger shadow-[inset_0_0_0_1.5px_var(--danger)]",
          (state === "on" || state === "off") && "bg-soft text-fg shadow-[inset_0_0_0_1px_var(--line-strong)]",
          state === "off" && "opacity-50",
        )}
      >
        {point.icon}
      </span>
      <span className="max-w-36 truncate text-md font-medium text-fg">{point.label}</span>
    </>
  );
  // Le bouton d'un point est à droite de son nom ; la même place à gauche garde le nom sous l'icône.
  const box = cx("flex w-max min-w-26 shrink-0 flex-col items-center gap-2.5 text-center", point.action && "px-7");
  return (
    <div data-point={point.id} data-state={state} className="relative shrink-0">
      {point.onPress ? (
        <RACButton onPress={point.onPress} className={cx(buttonReset, "group/point cursor-default rounded-lg font-sans", box, focusRing)}>
          {face}
        </RACButton>
      ) : (
        <div className={box}>{face}</div>
      )}
      {point.action && (
        <span className="absolute right-0 -bottom-1">
          <IconButton icon={point.action.icon} label={point.action.label} onPress={point.action.onPress} />
        </span>
      )}
    </div>
  );
}

/** Tirets d'un point au suivant, à la hauteur des icônes. */
function Link({ isLit, isMoving }: { isLit: boolean; isMoving: boolean }) {
  return (
    <span aria-hidden data-link={isLit ? "on" : "off"} className={cx("relative mb-7 h-1 min-w-4 flex-1 overflow-hidden", !isLit && "opacity-60")}>
      <span
        className={cx(
          "absolute inset-y-0 right-0 -left-3.5",
          isLit ? "[background:repeating-linear-gradient(90deg,var(--accent)_0_8px,transparent_8px_14px)]" : "[background:repeating-linear-gradient(90deg,var(--line-strong)_0_8px,transparent_8px_14px)]",
          isLit && isMoving && "socle-link-flow",
        )}
      />
    </span>
  );
}

function LinkChainView({ label, steps, isActive = false }: LinkChainProps) {
  return (
    <div role="group" aria-label={label} className={cx("socle-box flex w-full min-w-0 items-center py-3 font-sans", steps.length === 2 && "max-w-[500px]")}>
      {steps.map((step, i) => {
        const points = listOf(step);
        const next = steps[i + 1];
        const isNextOn = next !== undefined && listOf(next).some(isOn);
        const link = (isLit: boolean) => next && <Link isLit={isLit && isNextOn} isMoving={isActive} />;
        if (points.length === 1) {
          const point = points[0]!;
          const previous = i > 0 ? listOf(steps[i - 1]!) : null;
          return (
            <Fragment key={point.id}>
              <Point point={point} />
              {/* Rien ne sort d'un point où rien n'entre. */}
              {link(isOn(point) && (previous === null || previous.some(isOn)))}
            </Fragment>
          );
        }
        return (
          <div key={points[0]?.id ?? i} className="flex min-w-0 flex-[1.2] flex-col gap-5">
            {points.map((point) => (
              <div key={point.id} className="flex min-w-0 items-center">
                <Point point={point} />
                {link(isOn(point))}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export const LinkChain: MemoExoticComponent<(props: LinkChainProps) => ReactNode> = memo(LinkChainView);
LinkChain.displayName = "LinkChain";
