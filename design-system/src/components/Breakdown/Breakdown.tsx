/*
 * Répartition d'un total : une barre en parts, puis une ligne par part. Spec : Breakdown.spec.md. Décision : D-811.
 */
import { memo, useState, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { useFormatValue, type ValueFormat } from "../FormattedValue/FormattedValue";

export interface BreakdownItem {
  id: string;
  /** Ce que paie la part : « Fourniture ». */
  label: string;
  value: number;
}

export interface BreakdownProps extends ValueFormat {
  /** Nom de la répartition : « Montant du devis ». */
  label: string;
  /** Les parts, de la plus grande à la plus petite. Six au plus : au-delà, l'app en regroupe. */
  items: ReadonlyArray<BreakdownItem>;
}

/** Part d'accent de chaque couleur, de la plus forte à la plus claire : 100, 58 et 28 % pour trois parts. */
const strength = (i: number, n: number) => (n <= 1 ? 100 : Math.round(100 * 0.28 ** ((i / (n - 1)) ** 1.2)));
const shade = (i: number, n: number) => `color-mix(in oklab, var(--accent) ${strength(i, n)}%, var(--surface))`;

function BreakdownView({ label, items, ...format }: BreakdownProps) {
  const text = useFormatValue();
  const [active, setActive] = useState<string | null>(null);
  const shown = items.filter((it) => it.value > 0);
  return (
    <div className="socle-breakdown font-sans text-md text-fg">
      <div aria-hidden className="mb-2 flex h-[26px] gap-[3px]">
        {shown.map((it, i) => (
          <i
            key={it.id}
            data-part={it.id}
            className={cx("min-w-1 rounded-sm transition-opacity duration-[var(--dur-fast)] ease-standard forced-colors:border forced-colors:border-solid", active !== null && active !== it.id && "opacity-25")}
            style={{ flex: `${it.value} 1 0px`, background: shade(i, shown.length) }}
          />
        ))}
      </div>
      <ul aria-label={label} className="m-0 list-none p-0">
        {items.map((it) => {
          const at = shown.indexOf(it);
          return (
            <li
              key={it.id}
              onPointerEnter={() => setActive(it.id)}
              onPointerLeave={() => setActive(null)}
              className="-mx-1.5 flex min-h-[30px] items-center gap-2.5 rounded-sm px-1.5 hover:bg-soft"
            >
              <i aria-hidden className="size-[11px] shrink-0 rounded-[3px]" style={{ background: at < 0 ? "var(--track)" : shade(at, shown.length) }} />
              <span className="min-w-0 flex-1 break-words">{it.label}</span>
              <span className="shrink-0 font-medium tabular-nums">{text(it.value, { type: "number", ...format })}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Ce qui compose un total, dessiné (D-811). */
export const Breakdown: MemoExoticComponent<(props: BreakdownProps) => ReactNode> = memo(BreakdownView);
Breakdown.displayName = "Breakdown";
