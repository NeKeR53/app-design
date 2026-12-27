/*
 * La demande, la question et la réponse au bas de la grande vue (D-884) : ce qui est à juger se répond sur place.
 */
import { memo, useState } from "react";
import { Button } from "../../components/Button/Button";
import { TextInput } from "../../components/TextInput/TextInput";

export interface SheetAsk {
  /** La demande à laquelle la question répond, en une phrase. */
  request?: string;
  question: string;
  answers: readonly { id: string; label: string; isPrimary?: boolean }[];
  /** La note : `send` envoie ce qui est écrit, comme Entrée. `value` : une note gardée après un envoi raté. */
  note?: { label: string; send: string; value?: string };
  problem?: string;
  isBusy?: boolean;
  onAnswer: (id: string) => void;
  onNote?: (text: string) => void;
}

export const PreviewAsk = memo(function PreviewAsk({ request, question, answers, note, problem, isBusy = false, onAnswer, onNote }: SheetAsk) {
  const [text, setText] = useState(note?.value ?? "");
  const written = text.trim();
  const send = () => {
    if (written && !isBusy) onNote?.(written);
  };
  return (
    <section className="socle-sheets-ask socle-box flex flex-wrap items-end gap-3 rounded-lg border border-solid border-line bg-surface-raised px-4 py-3 text-md text-fg shadow-lg" aria-label={question}
      // Les chiffres et les flèches écrivent la note : ils ne feuillettent pas les contenus derrière.
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation();
      }}
    >
      <div className="min-w-[220px] flex-1">
        {request && <p className="m-0 text-sm text-fg-2">{request}</p>}
        <p className="m-0 font-semibold [overflow-wrap:anywhere]">{question}</p>
        {problem && (
          <p role="alert" className="m-0 text-sm text-danger">
            {problem}
          </p>
        )}
      </div>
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
      <div className="socle-sheets-answers flex min-w-0 max-w-full flex-wrap gap-2">
        {note && written ? (
          <Button variant="primary" isDisabled={isBusy} onPress={send}>
            {note.send}
          </Button>
        ) : null}
        {answers.map((answer) => (
          <Button key={answer.id} variant={answer.isPrimary && !written ? "primary" : "secondary"} isDisabled={isBusy} onPress={() => onAnswer(answer.id)}>
            {answer.label}
          </Button>
        ))}
      </div>
    </section>
  );
});
PreviewAsk.displayName = "PreviewOverlay.Ask";
