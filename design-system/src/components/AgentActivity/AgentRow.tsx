/*
 * Ligne d'agent repliable, interne : délégation (AgentActivity kind="delegate"), message entre agents (AgentMessage),
 * en-tête d'échange (ActivityGroup exchange) et compte rendu (AgentReport). Décisions : D-444 à D-447.
 * Même ligne que les outils (28 px, `--fs-sm` en `--fg-2`, icône de 15 px), robot neutre (pas d'accent, D-001),
 * chevron juste après le texte, sans roue (D-391). Dépliée : un panneau à cadre `--line`, sans fond, aligné sur le texte : les boutons secondaires et le champ y gardent leur fond `--field` (D-449).
 */
import { type ReactNode, type Ref, useId, useState } from "react";
import { Button } from "react-aria-components/Button";
import { Bot, ChevronDown } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";

/** Ligne : 28 px de haut au moins, texte `--fs-sm` en `--fg-2`, icône de 15 px (comme une ligne d'outil). */
export const agentLine = "flex min-h-7 min-w-0 items-center gap-2 py-0.5 text-sm text-fg-2";
/** Nom d'agent mis en avant : graisse moyenne, `--fg`. */
export const agentName = "font-semibold text-fg";

export interface AgentRowProps {
  /** Texte de la ligne, après l'icône. */
  label: ReactNode;
  /** Texte entier, en `title`, quand la ligne est coupée. */
  title: string;
  /** Au bout du texte, en `--fg-3` : l'heure d'un message. */
  meta?: ReactNode;
  /** Contenu du panneau ; sans lui, la ligne n'est pas repliable. */
  children?: ReactNode;
  /** Ouverture contrôlée par le parent. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  /** Action hors du bouton, au bout de la ligne (« Arrêter » d'un échange). */
  end?: ReactNode;
  /** Panneau sans fond : un échange y pose ses messages en retrait. */
  bare?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  /** Attributs de repère pour les tests et le style. */
  data?: Record<string, string>;
  /**
   * Le texte contient des boutons (un nom d'agent à ouvrir, D-629) : le bouton qui déplie ne porte que l'icône, nommé
   * par `title` ; un clic ailleurs sur la ligne déplie aussi, à la souris. Pas de bouton dans un bouton.
   */
  interactiveLabel?: boolean;
}

export function AgentRow({ label, title, meta, children, open: controlled, onOpenChange, defaultOpen = false, end, bare = false, buttonRef, data, interactiveLabel = false }: AgentRowProps) {
  const panel = useId();
  const [own, setOwn] = useState(defaultOpen);
  const open = controlled ?? own;
  const setOpen = (v: boolean) => {
    if (controlled === undefined) setOwn(v);
    onOpenChange?.(v);
  };
  const openable = children !== undefined && children !== null && children !== false;
  const content = (
    <>
      <Bot size={15} />
      <span className="min-w-0 truncate" title={title}>
        {label}
      </span>
      {meta && <span className="shrink-0 text-fg-3 tabular-nums">{meta}</span>}
      {openable && <ChevronDown size={12} className={cx("shrink-0 text-fg-3", !open && "-rotate-90")} />}
    </>
  );
  return (
    <div {...data} className="relative min-w-0 font-sans">
      <div className="flex min-w-0 items-center gap-2">
        {openable && interactiveLabel ? (
          <div className={agentLine}>
            <Button
              ref={buttonRef}
              aria-expanded={open}
              aria-label={title}
              {...(open ? { "aria-controls": panel } : {})}
              onPress={() => setOpen(!open)}
              className={cx(buttonReset, "-mx-0.5 inline-grid shrink-0 cursor-default place-items-center rounded-sm px-0.5 data-hovered:text-fg", focusRing)}
            >
              <Bot size={15} />
            </Button>
            {/* Clic hors d'un bouton : déplie, comme la ligne entière ailleurs ; le clavier passe par le bouton de l'icône. */}
            <span
              data-row-toggle=""
              className="flex min-w-0 cursor-default items-center gap-2 hover:text-fg"
              onClick={(e) => {
                if (!(e.target as Element).closest("button, a")) setOpen(!open);
              }}
            >
              <span className="min-w-0 truncate" title={title}>
                {label}
              </span>
              {meta && <span className="shrink-0 text-fg-3 tabular-nums">{meta}</span>}
              <ChevronDown size={12} aria-hidden="true" className={cx("shrink-0 text-fg-3", !open && "-rotate-90")} />
            </span>
          </div>
        ) : openable ? (
          <Button
            ref={buttonRef}
            aria-expanded={open}
            {...(open ? { "aria-controls": panel } : {})}
            onPress={() => setOpen(!open)}
            className={cx(buttonReset, agentLine, "-mx-0.5 max-w-full cursor-default rounded-sm px-0.5 text-start data-hovered:text-fg", focusRing)}
          >
            {content}
          </Button>
        ) : (
          <div className={agentLine}>{content}</div>
        )}
        {end && <div className="ms-auto flex shrink-0 items-center">{end}</div>}
      </div>
      {openable && open && (
        <div
          id={panel}
          className={cx(
            "ms-[23px] mt-1 mb-3 flex min-w-0 flex-col gap-2 text-sm text-fg",
            !bare && "socle-box rounded-md border border-line px-3 py-2.5",
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/** Note sous le texte d'un panneau : état de remise, accusé, explication d'une action ; `--fs-sm` en `--fg-2`. */
export function AgentNote({ children, icon, id }: { children: ReactNode; icon?: ReactNode; id?: string }) {
  return (
    <p id={id} className="m-0 flex items-center gap-1.5 text-sm text-fg-2">
      {icon}
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
AgentRow.displayName = "AgentRow";
AgentNote.displayName = "AgentNote";
