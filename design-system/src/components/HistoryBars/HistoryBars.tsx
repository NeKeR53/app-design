/*
 * Une barre par jour, à choisir. Spec : HistoryBars.spec.md. Décision : D-844.
 * `listbox` de React Aria : un arrêt de Tab, les flèches parcourent, un second clic retire le choix.
 */
import { memo, useState, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { ListBox, ListBoxItem } from "react-aria-components/ListBox";
import { cx } from "../../lib/cx";

export interface HistoryBar {
  id: string;
  /** « Dimanche 6 décembre ». */
  label: string;
  /** Hauteur : la taille de la sauvegarde. */
  value: number;
  /** Ce que cette barre a de particulier : « avant la mise à jour de Devis ». Un trait la coiffe. */
  mark?: string;
}

export interface HistoryBarsProps {
  /** Ce qu'on choisit : « Revenir à ». Nom de la liste ; il ne s'écrit pas. */
  label: string;
  /** De la plus ancienne à la plus récente. */
  items: readonly HistoryBar[];
  selectedId: string | null;
  onSelectionChange: (id: string | null) => void;
  /** Aux deux bouts, sans choix : « 24 novembre », « aujourd'hui ». Défaut : le nom des barres. */
  startLabel?: string;
  endLabel?: string;
  /** Un fait sur la barre choisie, après son nom : « 80 Mo ». */
  detail?: string;
  /** Ce qu'on peut en faire : des boutons, au bout de la ligne. */
  actions?: ReactNode;
}

const nameOf = (item: HistoryBar) => (item.mark ? `${item.label}, ${item.mark}` : item.label);

function HistoryBarsView({ label, items, selectedId, onSelectionChange, startLabel, endLabel, detail, actions }: HistoryBarsProps) {
  const [pointed, setPointed] = useState<string | null>(null);
  const top = Math.max(1, ...items.map((i) => i.value));
  const selected = items.find((i) => i.id === selectedId);
  const seen = items.find((i) => i.id === pointed);
  return (
    <div className="socle-box flex w-full min-w-0 flex-col gap-3 font-sans text-md text-fg">
      <ListBox
        aria-label={label}
        orientation="horizontal"
        selectionMode="single"
        selectedKeys={selected ? [selected.id] : []}
        onSelectionChange={(keys) => onSelectionChange(keys === "all" ? null : ((keys.values().next().value as string | undefined) ?? null))}
        className="flex h-23 max-w-full items-end gap-1 outline-none max-tablet:gap-0.5"
      >
        {items.map((item) => (
          <ListBoxItem
            key={item.id}
            id={item.id}
            textValue={nameOf(item)}
            aria-label={nameOf(item)}
            onHoverStart={() => setPointed(item.id)}
            onHoverEnd={() => setPointed((now) => (now === item.id ? null : now))}
            className="group/day flex h-full min-w-0 max-w-[34px] flex-1 cursor-default items-end rounded-md outline-none"
          >
            <span
              data-marked={item.mark ? "" : undefined}
              className={cx(
                "w-full rounded-sm bg-[color-mix(in_oklab,var(--accent)_34%,var(--surface))] transition-colors duration-[var(--dur-fast)]",
                "group-data-hovered/day:bg-[color-mix(in_oklab,var(--accent)_62%,var(--surface))] group-data-selected/day:bg-accent",
                "outline-focus group-data-focus-visible/day:outline-1 group-data-focus-visible/day:outline-offset-2 group-data-focus-visible/day:outline-solid",
                item.mark && "border-0 border-t-4 border-solid border-fg",
              )}
              style={{ height: `${20 + (Math.max(0, item.value) / top) * 80}%` } as CSSProperties}
            />
          </ListBoxItem>
        ))}
      </ListBox>
      <div className="flex min-h-(--row-h) flex-wrap items-center gap-x-2.5 gap-y-2">
        {selected ? (
          <>
            <span className="font-semibold">{nameOf(selected)}</span>
            {detail && <span className="text-sm text-fg-2">{detail}</span>}
            {actions && <span className="ml-auto flex flex-wrap items-center gap-2">{actions}</span>}
          </>
        ) : seen ? (
          // Survolée, une barre dit son nom à la place des deux bouts : rien ne bouge.
          <span aria-hidden>{nameOf(seen)}</span>
        ) : (
          <span aria-hidden className="flex w-full justify-between gap-4 text-fg-2">
            <span>{startLabel ?? items[0]?.label}</span>
            <span>{endLabel ?? items.at(-1)?.label}</span>
          </span>
        )}
      </div>
    </div>
  );
}

export const HistoryBars: MemoExoticComponent<(props: HistoryBarsProps) => ReactNode> = memo(HistoryBarsView);
HistoryBars.displayName = "HistoryBars";
