/*
 * Messages en attente, posés sur la saisie, sous le plan. Spec : MessageQueue.spec.md. Décisions : D-373, D-744.
 * Une ligne de 36 px par message : envoyer maintenant, modifier, retirer, toujours visibles. La ligne entière se tire
 * pour changer l'ordre ; Alt + flèches au clavier. L'ordre affiché suit le geste ; l'app reçoit l'ordre final.
 */
import { memo, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type MemoExoticComponent, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { ArrowUp, Clock, Pencil, X } from "../../icons";
import { ChatDockContext } from "../../lib/chatDock";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { leavingRef, noteDeparture } from "../../lib/listMotion";
import { useReorder } from "../../lib/reorder";
import { useMessages } from "../../provider/SocleProvider";
import { MentionText } from "../MentionInput/MentionInput";
import type { MentionReference } from "../MentionInput/mentions";
import { Tooltip } from "../Tooltip/Tooltip";

export interface QueuedMessage {
  /** Identifiant stable. */
  id: string;
  /** Aperçu : le texte du message, sans les pastilles. L'app donne un texte pour un message sans texte (« Texte collé »). */
  text: string;
  /** Pastilles du message, à leur position. */
  references?: MentionReference[];
  /** `false` : « Modifier » inactif (message avec pièces jointes, par exemple). Défaut : `true`. */
  isEditable?: boolean;
}

export interface MessageQueueProps {
  items: readonly QueuedMessage[];
  /** Nouvel ordre des identifiants. Sans lui, les lignes ne se tirent pas. Une promesse rejetée remet l'ordre d'avant. */
  onReorder?: (ids: string[]) => void | Promise<void>;
  /** « Modifier » : l'app remet le message dans la saisie. Sans lui ni `onChangeText`, pas de bouton. */
  onEdit?: (id: string) => void;
  /** « Retirer ». Sans lui, pas de bouton. */
  onRemove?: (id: string) => void;
  /** « Envoyer maintenant ». Sans lui, pas de bouton. */
  onSendNow?: (id: string) => void;
  /** Modification sur place : Entrée garde, Échap annule. Reçoit le texte rogné, non vide. Prime sur `onEdit`. */
  onChangeText?: (id: string, text: string) => void;
  isDisabled?: boolean;
}

/** Une ligne qui part se replie, et sa bulle, si elle arrive dans la conversation, part d'elle (D-816). */
const rowRef = (el: HTMLElement | null) => {
  const leave = leavingRef(el);
  return leave && (() => { noteDeparture(el); leave(); });
};

/** Bouton d'une ligne : 28 px, icône de 15 px, info-bulle. */
function RowAction({ icon, label, onPress, isDisabled }: { icon: ReactElement; label: string; onPress: () => void; isDisabled: boolean }) {
  return (
    <Tooltip content={label} placement="top">
      <Button
        aria-label={label}
        aria-describedby=""
        onPress={onPress}
        isDisabled={isDisabled}
        className={cx(
          buttonReset,
          "inline-grid size-7 shrink-0 cursor-default place-items-center rounded-[6px] text-fg-2 transition-colors duration-[var(--dur-fast)] ease-standard",
          "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent",
          focusRing,
        )}
      >
        {icon}
      </Button>
    </Tooltip>
  );
}

function MessageQueueView({ items, onReorder, onEdit, onRemove, onSendNow, onChangeText, isDisabled = false }: MessageQueueProps): ReactNode {
  const m = useMessages();
  const docked = useContext(ChatDockContext);
  const hintId = useId();
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<string>();
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const { scope, ordered, draggedId, startDrag, move } = useReorder(items, onReorder, (id, order) =>
    setStatus(m.queueMoved(order.findIndex((i) => i.id === id) + 1, order.length)),
  );
  const last = items.at(-1)?.id;
  const known = useRef(items.length);
  // Un message mis en attente se voit : la file défile jusqu'à lui.
  useEffect(() => {
    const el = list.current;
    if (el && last !== undefined && items.length > known.current) el.scrollTop = el.scrollHeight;
    known.current = items.length;
  }, [items.length, last]);
  if (!items.length) return null;

  const sortable = Boolean(onReorder) && items.length > 1 && !isDisabled;
  // Le message modifié n'existe plus (parti, retiré) : la modification s'arrête d'elle-même.
  const edited = items.some((i) => i.id === editing) ? editing : undefined;

  const beginEdit = (item: QueuedMessage) => {
    if (isDisabled || item.isEditable === false) return;
    if (!onChangeText) {
      onEdit?.(item.id);
      return;
    }
    setDraft(item.text);
    setEditing(item.id);
  };
  const endEdit = (keep: boolean) => {
    const text = draft.trim();
    setEditing(undefined);
    if (keep && edited && text && text !== items.find((i) => i.id === edited)?.text) onChangeText?.(edited, text);
  };
  const onRowKey = (event: KeyboardEvent<HTMLLIElement>, item: QueuedMessage) => {
    if (event.target !== event.currentTarget) return;
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      if (sortable) move(item.id, event.key === "ArrowUp" ? -1 : 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      beginEdit(item);
    }
  };
  const onRowPointer = (event: ReactPointerEvent<HTMLLIElement>, id: string) => {
    if (sortable && !edited && !(event.target as HTMLElement).closest("button,textarea")) startDrag(event, id, event.currentTarget);
  };

  return (
    <section
      ref={leavingRef}
      aria-label={m.queueLabel(items.length)}
      aria-describedby={hintId}
      data-message-queue=""
      className={cx("min-w-0 font-sans text-fg", !docked && "socle-box rounded-composer border border-line-strong bg-soft")}
    >
      <span id={hintId} hidden>
        {m.queueWaiting}
      </span>
      <ol ref={list} className="m-0 max-h-[min(180px,max(72px,30cqh))] list-none overflow-y-auto overscroll-contain p-0">
        {ordered.map((item, index) => {
          const isEditing = edited === item.id;
          return (
            <li
              key={item.id}
              ref={rowRef}
              // Focus au clavier : Alt + flèches déplacent, Entrée modifie.
              tabIndex={isEditing ? -1 : 0}
              aria-label={item.text}
              aria-describedby={`${hintId}-row`}
              data-sortable-id={item.id}
              data-sortable-scope={scope}
              className={cx(
                "socle-queue-row socle-box flex min-h-9 min-w-0 items-center gap-0.5 overflow-hidden ps-[13px] pe-2 text-md text-fg-2 outline-focus focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-solid",
                !isEditing && "h-9 select-none hover:text-fg",
                sortable && !isEditing && "cursor-grab touch-none",
                draggedId === item.id && "opacity-40",
              )}
              onPointerDown={(event) => onRowPointer(event, item.id)}
              onKeyDown={(event) => onRowKey(event, item)}
            >
              <Clock size={16} className="me-[9px] shrink-0 text-fg-3" />
              {isEditing ? (
                <textarea
                  // Modification sur place : le focus y va tout de suite.
                  autoFocus
                  aria-label={m.queueEdit(index + 1)}
                  value={draft}
                  rows={Math.min(6, Math.max(1, Math.ceil(draft.length / 60)))}
                  className="m-0 my-1.5 min-w-0 flex-1 resize-none border-0 bg-transparent p-0 font-sans text-md text-fg outline-none"
                  onChange={(event) => setDraft(event.target.value)}
                  onFocus={(event) => event.currentTarget.setSelectionRange(draft.length, draft.length)}
                  onBlur={() => endEdit(true)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      endEdit(true);
                    } else if (event.key === "Escape") {
                      event.preventDefault();
                      event.stopPropagation();
                      endEdit(false);
                    }
                  }}
                />
              ) : (
                <span data-queue-text="" className="min-w-0 flex-1 truncate">
                  <MentionText text={item.text} references={item.references ?? []} />
                </span>
              )}
              {!isEditing && (
                <>
                  {onSendNow && <RowAction icon={<ArrowUp size={15} />} label={m.queueSendNow(index + 1)} isDisabled={isDisabled} onPress={() => onSendNow(item.id)} />}
                  {(onEdit || onChangeText) && <RowAction icon={<Pencil size={15} />} label={m.queueEdit(index + 1)} isDisabled={isDisabled || item.isEditable === false} onPress={() => beginEdit(item)} />}
                  {onRemove && <RowAction icon={<X size={15} />} label={m.queueRemove(index + 1)} isDisabled={isDisabled} onPress={() => onRemove(item.id)} />}
                </>
              )}
            </li>
          );
        })}
      </ol>
      <span id={`${hintId}-row`} hidden>
        {sortable ? m.queueCardHint : m.queueCardEditHint}
      </span>
      <span role="status" className="sr-only">
        {status}
      </span>
    </section>
  );
}

/** Messages en attente, une ligne chacun, posés sur la saisie (D-744). */
export const MessageQueue: MemoExoticComponent<(props: MessageQueueProps) => ReactNode> = memo(MessageQueueView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
MessageQueue.displayName = "MessageQueue";
