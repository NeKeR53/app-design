/*
 * Un tout compté en carrés : ce qui est fait est plein, le reste est un contour. Spec : UnitGrid.spec.md. Décision : D-812.
 */
import { memo, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { TONE_COLOR } from "../../lib/statusTone";
import type { StatusTone } from "../Badge/Badge";

export interface UnitGridProps {
  /** Combien sont faits. */
  value: number;
  /** Combien en tout. */
  total: number;
  /** Nom de l'image : « 29 devis acceptés sur 48 ». */
  label: string;
  /** Couleur des carrés pleins. Défaut : `success`. */
  tone?: StatusTone;
  /** Carrés par ligne. Défaut : 12. */
  columns?: 10 | 12 | 15 | 20;
  /** La phrase sous les carrés ; le nombre qui compte en gras : `<><b>29</b> acceptés sur 48</>`. */
  children?: ReactNode;
}

/** Au-delà, un carré vaut plusieurs éléments : la grille garde une taille lisible. */
const MAX_SQUARES = 120;

function UnitGridView({ value, total, label, tone = "success", columns = 12, children }: UnitGridProps) {
  const per = Math.max(1, Math.ceil(total / MAX_SQUARES));
  const squares = Math.ceil(Math.max(0, total) / per);
  const full = Math.min(squares, Math.round(Math.max(0, value) / per));
  return (
    <div className="socle-unit-grid font-sans text-md text-fg">
      <div role="img" aria-label={label} className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, "--unit": TONE_COLOR[tone] } as CSSProperties}>
        {Array.from({ length: squares }, (_, i) => (
          <i
            // Un carré qui se remplit est un autre élément : il s'anime seul.
            key={i < full ? `f${i}` : `v${i}`}
            data-full={i < full || undefined}
            className={cx("h-[26px] rounded-sm", i < full ? "socle-unit-in bg-[color-mix(in_oklab,var(--unit)_88%,var(--surface))] forced-colors:bg-[Highlight]" : "shadow-[inset_0_0_0_1px_var(--line-strong)] forced-colors:border forced-colors:border-solid")}
            style={{ "--unit-delay": `${Math.min(i * 9, 400)}ms` } as CSSProperties}
          />
        ))}
      </div>
      {children !== undefined && <p className="m-0 mt-3 [&_b]:font-semibold [&_strong]:font-semibold">{children}</p>}
    </div>
  );
}

/** Une part d'un tout, comptée en carrés (D-812). */
export const UnitGrid: MemoExoticComponent<(props: UnitGridProps) => ReactNode> = memo(UnitGridView);
UnitGrid.displayName = "UnitGrid";
