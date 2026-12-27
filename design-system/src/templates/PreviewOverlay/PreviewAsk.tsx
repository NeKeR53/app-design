/*
 * La grande vue avec une question (D-884, D-892) : une seule fenêtre. En haut, le sujet ou la question, une fois, et la
 * croix ; au milieu, le contenu, qui défile seul ; en bas, la barre des actions, toujours visible : la note et les réponses.
 */
import { createContext, memo, type ReactNode, useRef, useState } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Button } from "../../components/Button/Button";
import { TextInput } from "../../components/TextInput/TextInput";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { X } from "../../icons";
import { focusRing } from "../../lib/cx";
import { useMore } from "../../lib/scrollFit";
import { OptionList, Probe } from "../../components/Companion/options";
import { useMessages } from "../../provider/SocleProvider";

export interface SheetAsk {
  /** Le titre de la fenêtre, en entier : six lignes au plus, puis elle défile (D-894). */
  question: string;
  /** Avec un `detail`, ou quand les boutons ne tiennent pas sur une ligne : une liste à lettres (D-897). */
  answers: readonly { id: string; label: string; detail?: string; hint?: string; isPrimary?: boolean }[];
  /** La note : `send` envoie ce qui est écrit, comme Entrée. `value` : une note gardée après un envoi raté. */
  note?: { label: string; send: string; value?: string };
  /** Ce qui n'a pas marché, sur une ligne. */
  problem?: string;
  isBusy?: boolean;
  onAnswer: (id: string) => void;
  onNote?: (text: string) => void;
}

/** Le titre de la fenêtre : une feuille qui porte le même ne l'écrit pas une seconde fois. */
export const AskTitle = createContext<string | undefined>(undefined);

/** La barre des actions, au bas de la fenêtre : la note et les réponses, rien d'autre. */
const AskBar = memo(function AskBar({ question, answers, note, problem, isBusy = false, onAnswer, onNote }: SheetAsk) {
  const [text, setText] = useState(note?.value ?? "");
  const written = text.trim();
  const send = () => {
    if (written && !isBusy) onNote?.(written);
  };
  const [overflows, setOverflows] = useState(false);
  const isLettered = overflows || answers.some((answer) => answer.detail);
  const list = useRef<HTMLDivElement>(null);
  const labels = [...(note && written ? [note.send] : []), ...answers.map((answer) => answer.label)];
  useMore(list, isLettered ? labels.join("\n") : "");
  // Une seule en avant.
  const first = answers.find((answer) => answer.isPrimary)?.id;
  return (
    <section className="socle-sheets-ask socle-box" aria-label={question}
      // Les chiffres et les flèches écrivent la note : ils ne feuillettent pas les contenus derrière.
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation();
      }}
    >
      {problem && (
        <p role="alert" title={problem} className="m-0 w-full truncate text-sm text-danger">
          {problem}
        </p>
      )}
      {isLettered && (
        <div ref={list} tabIndex={0} className="socle-sheets-options">
          <OptionList
            options={answers.map((answer) => ({ ...answer, isPrimary: answer.id === first && !written, isDisabled: isBusy }))}
            onPress={onAnswer}
          />
        </div>
      )}
      <Probe labels={labels} of="ask" onFit={setOverflows} />
      {note && (
        <div className="min-w-[220px] flex-1">
          <TextInput
            label={note.label}
            hideLabel
            placeholder={note.label}
            value={text}
            onChange={setText}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault();
              send();
            }}
          />
        </div>
      )}
      {/* Listés, les choix sont au-dessus : sans note écrite, aucun bouton, et la note prend toute la largeur. */}
      {isLettered && !(note && written) ? null : (
        <div className="socle-sheets-answers ms-auto flex min-w-0 max-w-full gap-2">
          {note && written ? (
            <Tooltip content={note.send} isBesideFrame>
              <Button variant="primary" isDisabled={isBusy} onPress={send}>
                {note.send}
              </Button>
            </Tooltip>
          ) : null}
          {isLettered
            ? null
            : answers.map((answer) => (
                <Tooltip key={answer.id} content={answer.hint ?? answer.label} isBesideFrame>
                  <Button variant={answer.id === first && !written ? "primary" : "secondary"} isDisabled={isBusy} onPress={() => onAnswer(answer.id)}>
                    {answer.label}
                  </Button>
                </Tooltip>
              ))}
        </div>
      )}
    </section>
  );
});

export interface AskWindowProps {
  ask: SheetAsk;
  /** La disposition des contenus : elle donne la largeur. */
  kind: "single" | "stack" | "row" | "recall" | "list" | "present";
  isWide?: boolean;
  onDismiss: (() => void) | undefined;
  children: ReactNode;
}

/** Un seul cadre, un seul fond, une seule ombre : le titre, le contenu, les actions. */
export const AskWindow = memo(function AskWindow({ ask, kind, isWide, onDismiss, children }: AskWindowProps) {
  const m = useMessages();
  const heading = ask.question;
  const title = useRef<HTMLHeadingElement>(null);
  useMore(title, heading);
  return (
    <div role="dialog" aria-label={heading} data-tip-frame="" data-kind={kind} data-wide={isWide || undefined} className="socle-askwin socle-box border border-solid border-line bg-surface-raised text-md text-fg forced-colors:border-[CanvasText]">
      <header className="socle-askwin-head">
        {/* Ce qui défile se lit au clavier. */}
        <h1 ref={title} tabIndex={heading.length > 160 ? 0 : undefined} className="socle-askwin-title font-heading">{heading}</h1>
        {onDismiss && (
          <Tooltip content={m.overlayCloseAsk} placement="bottom">
            <RACButton className={`socle-askwin-x ${focusRing}`} aria-label={m.floatingClose} onPress={onDismiss}>
              <X />
            </RACButton>
          </Tooltip>
        )}
      </header>
      <AskTitle.Provider value={heading}>
        <div className="socle-askwin-body">{children}</div>
      </AskTitle.Provider>
      <AskBar key={ask.question} {...ask} />
    </div>
  );
});
AskBar.displayName = "PreviewOverlay.Ask";
AskWindow.displayName = "PreviewOverlay.AskWindow";
