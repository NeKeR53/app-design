/*
 * Le « i » d'un message de l'utilisateur : les contextes que l'app y a joints (D-888). Spec : ChatMessage.spec.md.
 * Déclencheur d'info-bulle de React Aria (survol après un délai, focus clavier, Échap) ; un clic garde le volet ouvert.
 * Le volet ne se monte qu'ouvert : un relevé a des centaines de messages.
 */
import { memo, useRef, useState, type KeyboardEvent, type MemoExoticComponent, type ReactNode } from "react";
import { Popover as AriaPopover } from "react-aria-components/Popover";
import { useTooltip, useTooltipTrigger } from "react-aria/useTooltipTrigger";
import { useTooltipTriggerState } from "react-stately/useTooltipTriggerState";
import { CircleInfo } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { TopLayer } from "../../lib/topLayer";
import { useMessages } from "../../provider/SocleProvider";

/** Un contexte joint au message : son titre et son texte, tel que l'agent le reçoit. */
export interface ChatMessageContext {
  title: string;
  text: string;
}

/** Attente au survol, et délai pour passer du « i » au volet. */
const TRIGGER = { delay: 200, closeDelay: 150 };

function MessageContextInfoView({ items, place }: { items: readonly ChatMessageContext[]; place: string }) {
  const m = useMessages();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const state = useTooltipTriggerState(TRIGGER);
  const { triggerProps } = useTooltipTrigger(TRIGGER, state, button);
  const { tooltipProps } = useTooltip({}, state);
  const open = pinned || state.isOpen;
  const close = () => {
    setPinned(false);
    state.close(true);
  };
  /** Le focus qui passe du « i » au volet, ou l'inverse, ne ferme rien. */
  const holds = (node: Node | null) => Boolean(node && (button.current?.contains(node) || panel.current?.contains(node)));
  const onBlur = (e: { relatedTarget: EventTarget | null }) => {
    if (!holds(e.relatedTarget as Node | null)) close();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !open) return;
    e.preventDefault();
    e.stopPropagation();
    close();
    button.current?.focus();
  };
  return (
    <>
      <button
        {...triggerProps}
        // Nos gestes s'ajoutent à ceux du déclencheur, posés un par un : React Compiler refuse une ref lue dans
        // une fonction confiée à `mergeProps` pendant le rendu.
        onBlur={(e) => {
          triggerProps.onBlur?.(e);
          onBlur(e);
        }}
        onKeyDown={(e) => {
          triggerProps.onKeyDown?.(e);
          onKeyDown(e);
        }}
        onClick={(e) => {
          triggerProps.onClick?.(e);
          if (pinned) return close();
          // WebKit ne donne pas le focus à un bouton cliqué : sans lui, un clic à côté ne fermerait rien.
          e.currentTarget.focus();
          setPinned(true);
        }}
        ref={button}
        type="button"
        data-message-context=""
        aria-label={m.messageContext}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cx(
          "grid size-6 cursor-pointer place-items-center rounded-sm border-0 bg-transparent p-0 text-fg-3 hover:text-fg aria-expanded:text-fg",
          nativeFocusRing,
          place,
        )}
      >
        <CircleInfo size={14} aria-hidden="true" />
      </button>
      {open && (
        <TopLayer anchor={button}>
          <AriaPopover
            triggerRef={button}
            isNonModal
            isOpen
            onOpenChange={(next) => !next && close()}
            shouldCloseOnInteractOutside={(element) => !holds(element)}
            placement="bottom start"
            offset={4}
            containerPadding={8}
            maxHeight={360}
            className="socle-box flex w-max max-w-[min(360px,calc(100vw-16px))] flex-col overflow-hidden rounded-lg border border-line bg-surface-raised font-sans text-fg shadow-md outline-none"
          >
            <div
              {...tooltipProps}
              onBlur={onBlur}
              onKeyDown={onKeyDown}
              ref={panel}
              role="dialog"
              aria-label={m.messageContext}
              tabIndex={-1}
              className="socle-focus-scroll flex min-h-0 cursor-auto flex-col gap-3 overflow-auto px-3.5 py-3 text-sm whitespace-normal outline-none [overflow-wrap:anywhere]"
            >
              {items.map((item, index) => (
                <div key={index}>
                  <div className="font-semibold">{item.title}</div>
                  <div className="whitespace-pre-wrap text-fg-2">{item.text}</div>
                </div>
              ))}
            </div>
          </AriaPopover>
        </TopLayer>
      )}
    </>
  );
}

export const MessageContextInfo: MemoExoticComponent<(props: { items: readonly ChatMessageContext[]; place: string }) => ReactNode> =
  memo(MessageContextInfoView);
/* Nom lu par le profileur de React, y compris en build minifiée (D-568). */
MessageContextInfo.displayName = "MessageContextInfo";
