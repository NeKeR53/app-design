/*
 * Liste à puces en texte courant. Spec : BulletList.spec.md. Décision : D-577.
 */
import { type ReactNode, memo, type MemoExoticComponent } from "react";

export interface BulletListProps {
  items: ReadonlyArray<{ key: string; content: ReactNode }>;
  /** Nom accessible de la liste. */
  label?: string;
}

/** Une puce par élément, 4 px entre deux lignes, mots longs coupés. */
function BulletListView({ items, label }: BulletListProps) {
  return (
    <ul aria-label={label} className="m-0 flex min-w-0 list-disc flex-col gap-1 pl-5 text-md text-fg">
      {items.map((item) => (
        <li key={item.key} className="min-w-0 [overflow-wrap:anywhere]">
          {item.content}
        </li>
      ))}
    </ul>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const BulletList: MemoExoticComponent<(props: BulletListProps) => ReactNode> = memo(BulletListView);
BulletList.displayName = "BulletList";
