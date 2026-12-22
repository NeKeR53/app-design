/*
 * Départ d'une création : une question, quelques réponses toutes prêtes. Spec : StartPrompt.spec.md. Décision : D-814.
 * La saisie libre est celle de la page (`ChatPage composer`) : StartPrompt remplit le fil vide au-dessus.
 */
import { memo, useId, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";

export interface StartPromptSuggestion {
  id: string;
  /** La réponse, comme l'utilisateur la dirait : « Suivre mes factures ». */
  label: string;
  /** Icône de 17 px, en accent. */
  icon?: ReactNode;
}

export interface StartPromptProps {
  /** Une question courte : « Que doit-il faire ? » */
  title: string;
  /** Trois à six réponses. */
  suggestions: ReadonlyArray<StartPromptSuggestion>;
  onSelect: (suggestion: StartPromptSuggestion) => void;
  isDisabled?: boolean;
}

function StartPromptView({ title, suggestions, onSelect, isDisabled = false }: StartPromptProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="socle-start-prompt flex min-h-full flex-col items-center justify-center gap-[18px] p-6 font-sans text-fg">
      <h2 id={id} className="m-0 text-center text-xl leading-snug font-heading text-balance">
        {title}
      </h2>
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
        {suggestions.map((s) => (
          <li key={s.id}>
            <Button
              isDisabled={isDisabled}
              onPress={() => onSelect(s)}
              className={cx(
                buttonReset,
                "inline-flex h-[34px] cursor-default items-center gap-2 rounded-md bg-surface px-[13px] text-md font-medium whitespace-nowrap shadow-[inset_0_0_0_1px_var(--line-strong)]",
                "transition-[background-color,scale] duration-[var(--dur-fast)] ease-standard data-disabled:opacity-40 data-hovered:bg-soft data-pressed:scale-[.97] data-pressed:bg-hover",
                focusRing,
              )}
            >
              {s.icon ? (
                <span aria-hidden className="inline-grid text-accent-text [&>svg]:size-[17px]">
                  {s.icon}
                </span>
              ) : null}
              {s.label}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Question de départ et réponses toutes prêtes (D-814). */
export const StartPrompt: MemoExoticComponent<(props: StartPromptProps) => ReactNode> = memo(StartPromptView);
StartPrompt.displayName = "StartPrompt";
