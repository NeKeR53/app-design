/*
 * Adapté du starter Tailwind de React Aria (adobe/react-spectrum, starters/tailwind),
 * licence Apache 2.0. Spec : Tooltip.spec.md.
 */
import { cloneElement, isValidElement, useRef, useState, type ReactElement, type Ref } from "react";
import type { ContextValue, TooltipProps as RACTooltipProps } from "react-aria-components";
import { Tooltip as RACTooltip, TooltipContext, TooltipTriggerStateContext } from "react-aria-components/Tooltip";
import { useTooltipTrigger } from "react-aria/useTooltipTrigger";
// Contexte que lit l'élément focusable (bouton, lien) pour recevoir les propriétés du déclencheur : celui que pose le
// TooltipTrigger de React Aria, importé par le même chemin que lui (react-aria est épinglé à une version exacte).
import { FocusableContext } from "react-aria/private/interactions/useFocusable";
import { useTooltipTriggerState } from "react-stately/useTooltipTriggerState";
import { useMessages, useSocle } from "../../provider/SocleProvider";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { TooltipTopLayer } from "../../lib/topLayer";
import { tipPlace, type TipPlace } from "../../lib/tipPlace";

export interface TooltipProps {
  /** Texte de l'info-bulle. Texte seul, sans mise en forme. */
  content: string;
  /** Côté préféré ; il change si la place manque. */
  placement?: "top" | "bottom" | "start" | "end";
  /**
   * Dans un cadre `data-tip-frame` (carte, fenêtre à réponses) : au-dessus sans couvrir un autre geste, sinon à côté du
   * cadre (D-895). Remplace `placement`.
   */
  isBesideFrame?: boolean;
  /** Raccourci affiché après le texte, par exemple "Mod+K" (D-032). */
  shortcut?: string;
  /** Deuxième ligne, en `--tip-fg-2` : la raison d'une action inactive (`disabledReason`). */
  description?: string;
  /** Élément focusable qui déclenche l'info-bulle. */
  children: ReactElement;
}

/** Délai d'apparition au premier survol (D-031). */
export const TOOLTIP_DELAY = 500;

/** Réglages du déclencheur : délai d'apparition, fermeture immédiate. */
const TRIGGER = { delay: TOOLTIP_DELAY, closeDelay: 0 };

/** Bulle sombre constante (D-030), rayon 8 px (D-040), sans flèche (D-033), fondu de 120 ms. */
export const TOOLTIP_CLASS =
  "max-w-[240px] rounded-md border border-tip-line bg-tip-bg px-2 py-[3px] font-sans text-sm leading-[1.4] text-tip-fg transition-opacity duration-[var(--dur-fast)] ease-standard data-entering:opacity-0 data-exiting:opacity-0";

export function Tooltip({ content, placement = "bottom", shortcut, description, isBesideFrame = false, children }: TooltipProps) {
  const { isMac } = useSocle();
  const m = useMessages();
  // Déclencheur de React Aria (TooltipTrigger) écrit par ses hooks : ses deux composants intermédiaires disparaissent,
  // le comportement reste le même (D-693). La bulle se monte à sa première ouverture, puis reste montée pour son fondu
  // de sortie : une page compte des dizaines d'info-bulles, presque toutes jamais ouvertes.
  const ref = useRef<HTMLElement>(null);
  const [beside, setBeside] = useState<TipPlace | null>(null);
  const state = useTooltipTriggerState({
    ...TRIGGER,
    onOpenChange: (isOpen) => {
      if (isOpen && isBesideFrame && ref.current) setBeside(tipPlace(ref.current, content));
    },
  });
  const { triggerProps, tooltipProps } = useTooltipTrigger(TRIGGER, state, ref);
  const [seen, setSeen] = useState(false);
  if (state.isOpen && !seen) setSeen(true);
  // React Aria filtre aria-keyshortcuts : on le pose directement sur l'élément.
  const keys = shortcut ? ariaShortcut(shortcut, isMac) : null;
  // La référence posée par l'app sur l'élément (`buttonRef`, D-485) est gardée.
  const trigger =
    keys && isValidElement<{ ref?: Ref<Element> }>(children)
      ? cloneElement(children as ReactElement<{ ref?: Ref<Element> }>, {
          ref: (el: Element | null) => {
            el?.setAttribute("aria-keyshortcuts", keys);
            const own = (children as ReactElement<{ ref?: Ref<Element> }>).props.ref;
            if (typeof own === "function") own(el);
            else if (own) own.current = el;
          },
        })
      : children;
  return (
    <FocusableContext.Provider value={{ ...triggerProps, ref }}>
      {trigger}
      {seen && (
        <TooltipTriggerStateContext.Provider value={state}>
          <TooltipContext.Provider value={{ ...tooltipProps, triggerRef: ref } as ContextValue<RACTooltipProps, HTMLDivElement>}>
            {/* Dans un <dialog> modal, la bulle va dans ce dialog, au-dessus de lui (D-486). */}
            <TooltipTopLayer>
              <RACTooltip placement={beside?.placement ?? placement} offset={beside?.offset ?? 6} containerPadding={8} className={TOOLTIP_CLASS}>
                {content}
                {shortcut && <kbd className="ml-2 font-sans text-tip-fg-2">{formatShortcut(shortcut, isMac, m)}</kbd>}
                {description && <span className="block text-tip-fg-2">{description}</span>}
              </RACTooltip>
            </TooltipTopLayer>
          </TooltipContext.Provider>
        </TooltipTriggerStateContext.Provider>
      )}
    </FocusableContext.Provider>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Tooltip.displayName = "Tooltip";
