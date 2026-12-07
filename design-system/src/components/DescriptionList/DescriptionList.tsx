/*
 * Paires libellé et valeur hors du panneau de détail. Spec : DescriptionList.spec.md. Décision : D-577.
 */
import { type ReactNode, memo, type MemoExoticComponent } from "react";

export interface DescriptionListProps {
  items: ReadonlyArray<{ label: string; value: ReactNode }>;
  /** Nom accessible de la liste. */
  label?: string;
}

/** Libellés en `--fg-2` dans une colonne de 120 px au moins, valeurs à droite ; 16 px entre colonnes, 8 px entre lignes. */
function DescriptionListView({ items, label }: DescriptionListProps) {
  return (
    <dl aria-label={label} className="m-0 grid min-w-0 grid-cols-[minmax(120px,max-content)_1fr] gap-x-4 gap-y-2">
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-md text-fg-2">{item.label}</dt>
          <dd className="m-0 min-w-0 text-md text-fg [overflow-wrap:anywhere]">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const DescriptionList: MemoExoticComponent<(props: DescriptionListProps) => ReactNode> = memo(DescriptionListView);
DescriptionList.displayName = "DescriptionList";
