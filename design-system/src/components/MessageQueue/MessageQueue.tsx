/*
 * Messages en file d'attente (D-373, D-443). Spec : MessageQueue.spec.md.
 * `list` (défaut) : en tête du cadre de ChatComposer, une ligne de 24 px par message : poignée (glisser, ou flèches
 * haut et bas), aperçu sur une ligne, Modifier, Retirer, « Envoyer maintenant ».
 * `stack` : au-dessus du cadre, une ligne comme celle de PlanTracker, le prochain message et « +N » (D-650) ; au survol
 * ou au focus, la liste grandit vers le haut, une ligne par message, qu'on glisse entière, qu'on modifie sur place,
 * qu'on envoie (↑) ou qu'on retire (×). L'ordre affiché suit le glissement ; l'app reçoit
 * l'ordre final au relâchement.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactElement } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { useReorder } from "../../lib/reorder";
import { useMessages } from "../../provider/SocleProvider";
import { ArrowUp, ChevronUp, Clock, ExternalArrow, GripVertical, Pencil, X } from "../../icons";
import { Tooltip } from "../Tooltip/Tooltip";
import { MentionText } from "../MentionInput/MentionInput";
import type { MentionReference } from "../MentionInput/mentions";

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
  items: QueuedMessage[];
  /** Nouvel ordre des identifiants. Sans lui, pas de poignée. Une promesse rejetée remet l'ordre d'avant. */
  onReorder?: (ids: string[]) => void | Promise<void>;
  /** « Modifier » : l'app remet le message dans la saisie. Sans lui, pas de bouton. */
  onEdit?: (id: string) => void;
  /** « Retirer ». Sans lui, pas de bouton. */
  onRemove?: (id: string) => void;
  /** « Envoyer maintenant ». Sans lui, pas de bouton. */
  onSendNow?: (id: string) => void;
  /**
   * Modification sur place (variante `stack`) : clic sur le texte, ou Entrée sur la carte ; Entrée garde, Échap annule.
   * Reçoit le texte rogné, non vide. Sans lui, le clic sur le texte appelle `onEdit`.
   */
  onChangeText?: (id: string, text: string) => void;
  /** `list` (défaut) : lignes en tête du cadre de ChatComposer. `stack` : pile repliée au-dessus du cadre (D-443). */
  variant?: "list" | "stack";
  isDisabled?: boolean;
}

/** Bouton d'action d'une ligne : 24 px, icône de 14 px, info-bulle. */
function RowAction({ icon, label, onPress, isDisabled }: { icon: ReactElement; label: string; onPress: () => void; isDisabled?: boolean | undefined }) {
  return (
    <Tooltip content={label} placement="top">
      <Button
        aria-label={label}
        aria-describedby=""
        onPress={onPress}
        isDisabled={isDisabled ?? false}
        className={cx(
          buttonReset,
          "inline-grid size-6 shrink-0 cursor-default place-items-center rounded-md text-fg-2 transition-colors duration-[var(--dur-fast)] ease-standard",
          "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent",
          focusRing,
        )}
      >
        {icon}
      </Button>
    </Tooltip>
  );
}

export function MessageQueue(props: MessageQueueProps) {
  return props.variant === "stack" ? <QueueStack {...props} /> : <QueueList {...props} />;
}

function QueueList({ items, onReorder, onEdit, onRemove, onSendNow, isDisabled = false }: MessageQueueProps) {
  const m = useMessages();
  const hintId = useId();
  const [status, setStatus] = useState("");
  const { scope, ordered, draggedId, startDrag, move } = useReorder(items, onReorder, (id, order) =>
    setStatus(m.queueMoved(order.findIndex((i) => i.id === id) + 1, order.length)),
  );
  if (!items.length) return null;
  const sortable = Boolean(onReorder) && items.length > 1 && !isDisabled;
  return (
    <section aria-label={m.queueLabel(items.length)} aria-describedby={hintId} className="socle-box -mt-0.5 mb-0.5 border-b border-line pr-1 pb-0.75 font-sans">
      <span id={hintId} hidden>
        {m.queueWaiting}
      </span>
      <ol className="m-0 list-none p-0">
        {ordered.map((item, index) => (
          <li
            key={item.id}
            data-sortable-id={item.id}
            data-sortable-scope={scope}
            className={cx("flex h-6 min-w-0 items-center gap-1 rounded-md pl-1 text-fg-2 hover:bg-surface-side", draggedId === item.id && "opacity-40")}
          >
            {sortable ? (
              <button
                type="button"
                aria-label={m.queueMove(index + 1)}
                aria-describedby={`${hintId}-move`}
                className="socle-btn inline-grid size-5 shrink-0 cursor-grab touch-none place-items-center rounded-md text-fg-2 hover:text-fg focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid"
                onPointerDown={(event) => {
                  const row = event.currentTarget.closest("li");
                  if (row) startDrag(event, item.id, row);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                  event.preventDefault();
                  move(item.id, event.key === "ArrowUp" ? -1 : 1);
                }}
              >
                <GripVertical size={12} />
              </button>
            ) : (
              <Clock size={12} className="mx-1 shrink-0" />
            )}
            <span className="min-w-0 flex-1 truncate text-sm text-fg" data-queue-text="">
              <MentionText text={item.text} references={item.references ?? []} />
            </span>
            <span className="flex shrink-0 items-center">
              {onEdit && <RowAction icon={<Pencil size={14} />} label={m.queueEdit(index + 1)} isDisabled={isDisabled || item.isEditable === false} onPress={() => onEdit(item.id)} />}
              {onRemove && <RowAction icon={<X size={14} />} label={m.queueRemove(index + 1)} isDisabled={isDisabled} onPress={() => onRemove(item.id)} />}
              {onSendNow && <RowAction icon={<ExternalArrow size={14} />} label={m.queueSendNow(index + 1)} isDisabled={isDisabled} onPress={() => onSendNow(item.id)} />}
            </span>
          </li>
        ))}
      </ol>
      <span id={`${hintId}-move`} hidden>
        {m.queueMoveHint}
      </span>
      <span role="status" className="sr-only">
        {status}
      </span>
    </section>
  );
}

/** Action d'une carte : 22 px, icône de 14 px, sans fond au repos ni pastille (D-443). */
function CardAction({ icon, label, onPress, isDisabled }: { icon: ReactElement; label: string; onPress: () => void; isDisabled: boolean }) {
  return (
    <Tooltip content={label} placement="top">
      <Button
        aria-label={label}
        aria-describedby=""
        onPress={onPress}
        isDisabled={isDisabled}
        className={cx(
          buttonReset,
          "inline-grid size-5.5 shrink-0 cursor-default place-items-center rounded-md text-fg-3 transition-colors duration-[var(--dur-fast)] ease-standard",
          "data-hovered:bg-hover data-hovered:text-fg data-pressed:bg-selected data-disabled:opacity-40 data-disabled:data-hovered:bg-transparent",
          focusRing,
        )}
      >
        {icon}
      </Button>
    </Tooltip>
  );
}

/** Le focus est dans la pile, et il vient du clavier (`:focus-visible`). */
function keyboardFocusIn(section: HTMLElement): boolean {
  const active = document.activeElement;
  return Boolean(active && section.contains(active) && active.matches(":focus-visible"));
}

/** Après la sortie du pointeur, la pile attend un peu avant de se replier : un passage rapide ne la fait pas clignoter. */
const FOLD_DELAY = 150;

/** Ligne d'un message dans la liste dépliée : 28 px au moins, comme une étape de PlanTracker (D-650). */
const row = "flex min-h-7 min-w-0 items-center gap-2 rounded-md border py-0.5 pr-0.5 pl-1.5 text-md text-fg";

function QueueStack({ items, onReorder, onEdit, onRemove, onSendNow, onChangeText, isDisabled = false }: MessageQueueProps) {
  const m = useMessages();
  const hintId = useId();
  const [status, setStatus] = useState("");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [editing, setEditing] = useState<string>();
  const [draft, setDraft] = useState("");
  const fold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dragged = useRef(false);
  const { scope, ordered, draggedId, startDrag, move } = useReorder(items, onReorder, (id, order) =>
    setStatus(m.queueMoved(order.findIndex((i) => i.id === id) + 1, order.length)),
  );
  useEffect(() => () => clearTimeout(fold.current), []);
  // Le message modifié n'existe plus (parti, retiré) : la modification s'arrête.
  useEffect(() => {
    if (editing && !items.some((i) => i.id === editing)) setEditing(undefined);
  }, [editing, items]);
  if (!items.length) return null;

  const sortable = Boolean(onReorder) && items.length > 1 && !isDisabled;
  // Dépliée au survol ou au focus ; jamais repliée pendant un glisser ou une modification.
  const open = hovered || focused || Boolean(draggedId) || Boolean(editing);
  const next = ordered[0]!;
  const rest = ordered.length - 1;
  const canEdit = (item: (typeof items)[number]) => !isDisabled && item.isEditable !== false && Boolean(onChangeText || onEdit);

  const beginEdit = (item: (typeof items)[number]) => {
    if (!canEdit(item)) return;
    if (!onChangeText) {
      onEdit?.(item.id);
      return;
    }
    setDraft(item.text);
    setEditing(item.id);
  };
  const endEdit = (keep: boolean) => {
    const id = editing;
    setEditing(undefined);
    const text = draft.trim();
    if (keep && id && text && text !== items.find((i) => i.id === id)?.text) onChangeText?.(id, text);
  };
  const onCardKey = (event: KeyboardEvent<HTMLLIElement>, item: (typeof items)[number]) => {
    if (event.target !== event.currentTarget) return;
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      if (sortable) move(item.id, event.key === "ArrowUp" ? -1 : 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      beginEdit(item);
    }
  };
  const onCardPointer = (event: ReactPointerEvent<HTMLLIElement>, id: string) => {
    dragged.current = false;
    if (!sortable || editing || (event.target as HTMLElement).closest("button,textarea")) return;
    const start = { x: event.clientX, y: event.clientY };
    const watch = (pointer: PointerEvent) => {
      if ((pointer.clientX - start.x) ** 2 + (pointer.clientY - start.y) ** 2 >= 16) dragged.current = true;
    };
    window.addEventListener("pointermove", watch);
    window.addEventListener("pointerup", () => window.removeEventListener("pointermove", watch), { once: true });
    startDrag(event, id, event.currentTarget);
  };

  return (
    <section
      aria-label={m.queueLabel(items.length)}
      aria-describedby={hintId}
      data-open={open || undefined}
      className="socle-box relative min-w-0 font-sans text-fg"
      onPointerEnter={() => {
        clearTimeout(fold.current);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        const section = event.currentTarget;
        clearTimeout(fold.current);
        fold.current = setTimeout(() => {
          setHovered(false);
          // Un élément retiré (carte envoyée, retirée) ne rend pas toujours le focus : on relit où il est.
          setFocused(keyboardFocusIn(section));
        }, FOLD_DELAY);
      }}
      // Seul le focus clavier garde la pile dépliée : après un clic, elle se replie quand la souris part.
      onFocus={(event) => setFocused(keyboardFocusIn(event.currentTarget))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <span id={hintId} hidden>
        {m.queueWaiting}
      </span>
      {/*
        Liste dépliée, comme le plan de PlanTracker (D-650) : posée sur la ligne, elle grandit vers le haut par-dessus
        le relevé, dans le même cadre. Toujours dans le DOM pour le clavier et le lecteur d'écran.
      */}
      <div
        data-queue-cards=""
        className={cx(
          "socle-box socle-focus-scroll absolute inset-x-0 bottom-full z-10 -mb-px max-h-[min(40cqh,360px)] overflow-auto overscroll-contain rounded-t-lg border border-b-0 border-line bg-surface px-1.5 pt-1.5 pb-1",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <ol className="m-0 flex list-none flex-col p-0">
          {ordered.map((item, index) => {
            const isEditing = editing === item.id;
            return (
              <li
                key={item.id}
                tabIndex={isEditing ? -1 : 0}
                aria-label={item.text}
                aria-describedby={`${hintId}-card`}
                data-sortable-id={item.id}
                data-sortable-scope={scope}
                className={cx(
                  row,
                  "group/card focus-visible:outline-1 focus-visible:-outline-offset-1 outline-focus focus-visible:outline-solid",
                  // Pas de sélection de texte pendant un glisser ; le champ de modification garde la sienne.
                  isEditing ? "border-accent" : "border-transparent select-none hover:bg-surface-side",
                  sortable && !isEditing && "cursor-grab touch-none",
                  draggedId === item.id && "opacity-40",
                )}
                onPointerDown={(event) => onCardPointer(event, item.id)}
                onKeyDown={(event) => onCardKey(event, item)}
              >
                <span aria-hidden="true" className="w-4 shrink-0 text-sm text-fg-3 tabular-nums">
                  {index + 1}
                </span>
                {isEditing ? (
                  <textarea
                    // Modification sur place : le focus y va tout de suite.
                    autoFocus
                    aria-label={m.queueEdit(index + 1)}
                    value={draft}
                    rows={Math.min(6, Math.max(1, Math.ceil(draft.length / 60)))}
                    className="m-0 min-w-0 flex-1 resize-none border-0 bg-transparent p-0 font-sans text-md text-fg outline-none"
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
                  <span
                    data-queue-text=""
                    className={cx("min-w-0 flex-1 truncate", canEdit(item) && "cursor-text")}
                    onClick={() => {
                      if (!dragged.current) beginEdit(item);
                    }}
                  >
                    <MentionText text={item.text} references={item.references ?? []} />
                  </span>
                )}
                <span className={cx("flex shrink-0 items-center opacity-0 transition-opacity duration-[var(--dur-fast)] group-hover/card:opacity-100 group-focus-within/card:opacity-100", isEditing && "hidden")}>
                  {onSendNow && <CardAction icon={<ArrowUp size={14} />} label={m.queueSendNow(index + 1)} isDisabled={isDisabled} onPress={() => onSendNow(item.id)} />}
                  {onRemove && <CardAction icon={<X size={14} />} label={m.queueRemove(index + 1)} isDisabled={isDisabled} onPress={() => onRemove(item.id)} />}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {/* Ligne repliée, comme celle de PlanTracker : le prochain message et « +N ». Décorative : la liste reste lue. */}
      <div
        aria-hidden="true"
        data-queue-stack=""
        className={cx("socle-box flex h-8 min-w-0 items-center gap-2 border border-line bg-surface px-3 text-md text-fg", open ? "rounded-b-lg" : "rounded-lg")}
      >
        <Clock size={14} className="shrink-0 text-fg-3" />
        <span className="min-w-0 flex-1 truncate">
          <MentionText text={next.text} references={next.references ?? []} />
        </span>
        {rest > 0 && <span className="shrink-0 text-sm text-fg-3 tabular-nums">{m.queueMore(rest)}</span>}
        <ChevronUp size={14} className={cx("shrink-0 text-fg-3", open && "rotate-180")} />
      </div>
      <span id={`${hintId}-card`} hidden>
        {sortable ? m.queueCardHint : m.queueCardEditHint}
      </span>
      <span role="status" className="sr-only">
        {status}
      </span>
    </section>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
MessageQueue.displayName = "MessageQueue";
