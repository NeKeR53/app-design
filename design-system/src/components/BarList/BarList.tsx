/*
 * Classement en barres : un nom, une barre, une valeur par ligne. Spec : BarList.spec.md. Décision : D-812.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useFormatValue, type ValueFormat } from "../FormattedValue/FormattedValue";
import { OverflowTooltip } from "../Tooltip/OverflowTooltip";

export interface BarListItem {
  id: string;
  label: string;
  value: number;
}

export interface BarListProps extends ValueFormat {
  /** Nom de la liste : « Clients par chiffre d'affaires ». */
  label: string;
  /** Les lignes, dans l'ordre à montrer ; en général de la plus grande à la plus petite. */
  items: ReadonlyArray<BarListItem>;
  /** Une ligne ouvre l'élément : la ligne entière devient un bouton. */
  onOpen?: (id: string) => void;
}

const ROW = "grid h-8 w-full grid-cols-[minmax(72px,128px)_minmax(0,1fr)_auto] items-center gap-3 rounded-sm text-start font-sans text-md text-fg";

function BarListView({ label, items, onOpen, ...format }: BarListProps) {
  const text = useFormatValue();
  const max = Math.max(0, ...items.map((it) => it.value));
  const row = (it: BarListItem) => (
    <>
      <span className="min-w-0">
        <OverflowTooltip text={it.label} textClass="block truncate" />
      </span>
      <span aria-hidden className="h-4">
        <i
          className="block h-full min-w-0.5 rounded-sm bg-[color-mix(in_oklab,var(--accent)_52%,var(--surface))] transition-colors duration-[var(--dur-fast)] ease-standard group-hover/bar:bg-accent group-data-focus-visible/bar:bg-accent forced-colors:bg-[Highlight]"
          style={{ width: `${max > 0 ? Math.max(0, it.value / max) * 100 : 0}%` }}
        />
      </span>
      <span className="min-w-[78px] text-end font-medium tabular-nums">{text(it.value, { type: "number", ...format })}</span>
    </>
  );
  return (
    <ul aria-label={label} className="socle-bar-list m-0 list-none p-0">
      {items.map((it) => (
        <li key={it.id}>
          {onOpen ? (
            <Button onPress={() => onOpen(it.id)} className={cx(buttonReset, ROW, "group/bar cursor-default", focusRing)}>
              {row(it)}
            </Button>
          ) : (
            <div className={cx("group/bar", ROW)}>{row(it)}</div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Éléments comparés par une barre (D-812). */
export const BarList: MemoExoticComponent<(props: BarListProps) => ReactNode> = memo(BarListView);
BarList.displayName = "BarList";
