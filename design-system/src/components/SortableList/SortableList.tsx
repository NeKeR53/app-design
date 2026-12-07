/*
 * Lignes libres qu'on réordonne. Spec : SortableList.spec.md. Décision : D-585.
 * Chaque ligne porte une poignée (DragHandle) ; souris, doigt et clavier ; l'ordre affiché suit le glisser
 * et revient en arrière si l'app refuse (lib/reorder).
 */
import { memo, type ReactNode, useRef, useState } from "react";
import { cx } from "../../lib/cx";
import { useReorder } from "../../lib/reorder";
import { DragHandle } from "../DragHandle/DragHandle";

export interface SortableListProps<T extends { id: string }> {
  items: readonly T[];
  /** Nom accessible de la liste. */
  label: string;
  /** L'élément dans une phrase : « la page Clients ». Nom de la poignée : « Déplacer la page Clients ». */
  itemLabel: (item: T) => string;
  /** Contenu d'une ligne. `handle` : la poignée, à poser au début ; absente si la liste ne se réordonne pas. */
  renderItem: (item: T, context: { handle: ReactNode; index: number }) => ReactNode;
  /** Nouvel ordre, et l'élément déplacé. Une promesse rejetée remet l'ordre d'avant. Sans lui, pas de poignée. */
  onReorder?: (ids: string[], movedId: string) => void | Promise<void>;
  /** Trait `--line` entre deux lignes. Défaut : `true`. */
  divided?: boolean;
  /** Enregistrement en cours : poignées inactives. */
  isDisabled?: boolean;
  /** Retrait de 24 px (lignes d'un niveau inférieur : les onglets d'une page). */
  nested?: boolean;
}

function SortableListView<T extends { id: string }>({ items, label, itemLabel, renderItem, onReorder, divided = true, isDisabled = false, nested = false }: SortableListProps<T>) {
  const [status, setStatus] = useState("");
  const moved = useRef("");
  const { scope, ordered, draggedId, startDrag, move } = useReorder(
    items,
    onReorder ? (ids) => onReorder(ids, moved.current) : undefined,
    (id, order) => {
      moved.current = id;
      setStatus(`${itemLabel(order.find((i) => i.id === id) ?? order[0]!)} : position ${order.findIndex((i) => i.id === id) + 1} sur ${order.length}`);
    },
  );
  const sortable = Boolean(onReorder) && items.length > 1;
  return (
    <>
      <ul aria-label={label} className={cx("m-0 flex min-w-0 list-none flex-col p-0", divided && "divide-y divide-line", nested && "pl-6")}>
        {ordered.map((item, index) => {
          const handle = sortable ? (
            <DragHandle
              label={`Déplacer ${itemLabel(item)}`}
              isDisabled={isDisabled}
              isLifted={draggedId === item.id}
              onPointerDown={(event) => {
                const row = event.currentTarget.closest<HTMLElement>("[data-sortable-scope]");
                if (row) startDrag(event, item.id, row);
              }}
              onMove={(direction) => {
                if (direction === "up" || direction === "left") move(item.id, -1);
                else move(item.id, 1);
              }}
            />
          ) : null;
          return (
            <li key={item.id} data-sortable-id={item.id} data-sortable-scope={scope} className={cx("min-w-0", draggedId === item.id && "opacity-40")}>
              {renderItem(item, { handle, index })}
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">
        {status}
      </span>
    </>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const SortableList = memo(SortableListView) as unknown as (<T extends { id: string }>(props: SortableListProps<T>) => ReactNode) & { displayName?: string };
SortableList.displayName = "SortableList";
