/*
 * Message entre deux agents, sur une ligne d'activité. Spec : AgentMessage.spec.md. Décision : D-445.
 * « **émetteur** → destinataire · nature · heure », repliée ; dépliée : le texte, l'état de remise, l'accusé.
 * Une question ou une décision qui attend une réponse est dépliée à l'arrivée, avec le champ « Répondre ».
 */
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Check } from "../../icons";
import { buttonReset, cx, focusRing, nativeFocusRing } from "../../lib/cx";
import { Button as AriaButton } from "react-aria-components/Button";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { AgentNote, AgentRow, agentName } from "./AgentRow";

export type AgentMessageNature = "info" | "task" | "question" | "answer" | "decision";

export interface AgentMessageProps {
  /** Agent qui écrit. */
  from: string;
  /** Agent (ou conversation) qui reçoit. */
  to: string;
  /**
   * `info` (défaut), `question`, `answer` ; `task` : « Consigne », une tâche confiée à un sous-agent (D-629) ;
   * `decision` : décision attendue, en `--warning`.
   */
  nature?: AgentMessageNature;
  /** Texte du message, montré au dépli. Peut être riche (Markdown de l'app). */
  text: ReactNode;
  /** Heure d'envoi, déjà écrite par l'app (« 16:34 »), au bout de la ligne. */
  time?: string;
  /** Date lisible par la machine, pour `<time dateTime>`. */
  dateTime?: string;
  /** Nom mis en gras : `from` (défaut) ou `to` (la conversation affichée est l'émetteur). */
  emphasis?: "from" | "to";
  /** État de remise, écrit par l'app : « Remis au tour suivant ». */
  delivery?: string;
  /** Accusé ou réponse reçue, écrit par l'app : « Accusé de réception à 16:35 ». Précédé d'une coche. */
  receipt?: string;
  /**
   * Le message attend une réponse de l'utilisateur. Avec `onReply` et une nature `question` ou `decision`,
   * la ligne est dépliée à l'arrivée et montre le champ « Répondre ».
   */
  awaitingReply?: boolean;
  /** Reçoit la réponse saisie. L'app passe ensuite `awaitingReply` à `false`. */
  onReply?: (text: string) => void;
  /** Réponse impossible pour l'instant. */
  isReplyDisabled?: boolean;
  /**
   * Ouvre l'émetteur ou le destinataire (sa conversation) : son nom devient un bouton sur la ligne repliée (D-629).
   * Le reste de la ligne déplie toujours le message.
   */
  onOpenFrom?: () => void;
  onOpenTo?: () => void;
  /** Ouverture au premier affichage. Défaut : déplié si une réponse est attendue, replié sinon. */
  defaultExpanded?: boolean;
}

export function AgentMessage({
  from,
  to,
  nature = "info",
  text,
  time,
  dateTime,
  emphasis = "from",
  delivery,
  receipt,
  awaitingReply = false,
  onReply,
  isReplyDisabled = false,
  defaultExpanded,
  onOpenFrom,
  onOpenTo,
}: AgentMessageProps) {
  const m = useMessages();
  const asks = nature === "question" || nature === "decision";
  const replying = asks && awaitingReply && onReply !== undefined;
  const [open, setOpen] = useState(defaultExpanded ?? replying);
  const button = useRef<HTMLButtonElement>(null);
  const natureLabel = {
    info: m.agentNatureInfo,
    task: m.agentNatureTask,
    question: m.agentNatureQuestion,
    answer: m.agentNatureAnswer,
    decision: m.agentNatureDecision,
  }[nature];
  const title = `${from} → ${to} · ${natureLabel}${time ? ` · ${time}` : ""}`;
  return (
    <AgentRow
      data={{ "data-agent-message": nature, ...(replying ? { "data-awaiting": "" } : {}) }}
      title={title}
      interactiveLabel={Boolean(onOpenFrom || onOpenTo)}
      open={open}
      onOpenChange={setOpen}
      buttonRef={button}
      meta={time ? dateTime ? <time dateTime={dateTime}>{time}</time> : time : undefined}
      label={
        <>
          <AgentNameLink name={from} strong={emphasis === "from"} onOpen={onOpenFrom} /> <span aria-hidden="true">→</span>
          <span className="sr-only"> {m.agentMessageTo} </span> <AgentNameLink name={to} strong={emphasis === "to"} onOpen={onOpenTo} /> ·{" "}
          <span className={cx(nature === "decision" && "font-medium text-warning")}>{natureLabel}</span>
        </>
      }
    >
      <div className="min-w-0 text-md leading-[1.5] whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</div>
      {delivery && <AgentNote>{delivery}</AgentNote>}
      {receipt && <AgentNote icon={<Check size={14} />}>{receipt}</AgentNote>}
      {replying && (
        <ReplyField
          from={from}
          isDisabled={isReplyDisabled}
          onSend={(value) => onReply?.(value)}
          onCancel={() => {
            setOpen(false);
            requestAnimationFrame(() => button.current?.focus());
          }}
        />
      )}
    </AgentRow>
  );
}

/** Nom d'agent ; avec `onOpen`, un bouton discret qui ouvre sa conversation, souligné au survol (D-629). */
function AgentNameLink({ name, strong, onOpen }: { name: string; strong: boolean; onOpen: (() => void) | undefined }) {
  const m = useMessages();
  if (!onOpen) return <span className={cx(strong && agentName)}>{name}</span>;
  return (
    <AriaButton
      aria-label={m.agentOpenNamed(name)}
      onPress={onOpen}
      className={cx(buttonReset, "inline cursor-pointer rounded-sm underline-offset-2 data-hovered:text-fg data-hovered:underline", strong && agentName, focusRing)}
    >
      {name}
    </AriaButton>
  );
}

/** Champ « Répondre » : une ligne qui grandit ; Entrée envoie, Maj+Entrée va à la ligne, Échap replie le message. */
function ReplyField({ from, isDisabled, onSend, onCancel }: { from: string; isDisabled: boolean; onSend: (v: string) => void; onCancel: () => void }) {
  const m = useMessages();
  const [value, setValue] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  const send = () => {
    const v = value.trim();
    if (!v || isDisabled) return;
    onSend(v);
    setValue("");
  };
  return (
    <div className="flex items-end gap-2">
      <textarea
        ref={field}
        aria-label={m.agentReplyLabel(from)}
        placeholder={m.agentReplyPlaceholder}
        value={value}
        rows={1}
        readOnly={isDisabled}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            onCancel();
          } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        className={cx(
          "socle-box block max-h-[40vh] min-w-0 flex-1 resize-none overflow-auto rounded-md border border-line-strong bg-field px-3 py-1.5 font-sans text-md leading-[1.5] text-fg placeholder:text-fg-3",
          nativeFocusRing,
        )}
      />
      <Button size="sm" onPress={send} isDisabled={isDisabled || !value.trim()}>
        {m.agentReply}
      </Button>
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
AgentMessage.displayName = "AgentMessage";
