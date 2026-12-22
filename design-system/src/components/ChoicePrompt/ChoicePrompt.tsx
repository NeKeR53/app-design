/*
 * Question ou autorisation de l'agent, au-dessus de la zone de saisie. Spec : ChoicePrompt.spec.md. Décision : D-377.
 * Reprise de la carte de question de l'app de référence : options numérotées, touches 1 à 9, « Autre réponse… ».
 * Les options sont des actions immédiates : `ListBox` de React Aria sans sélection, avec `onAction`.
 * D-726 : « ? » et « ! » dessinés, donc centrés quelle que soit la police ; cadre au rayon du champ de saisie.
 * D-745 : posée sur la saisie ; deux choix courts tiennent sur une ligne, avec leurs boutons.
 * D-448 : `details`, un détail repliable au contenu riche (« Mission proposée »), sous la question.
 */
import { memo, type MemoExoticComponent, type ReactNode, useContext, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "../../icons";
import { ChatDockContext } from "../../lib/chatDock";
import { ListBox, ListBoxItem } from "react-aria-components/ListBox";
import { Button as RACButton } from "react-aria-components/Button";
import { Button } from "../Button/Button";
import { buttonReset, cx, nativeFocusRing, insetFocusRing } from "../../lib/cx";
import { unfoldingRef } from "../../lib/listMotion";
import { useMessages } from "../../provider/SocleProvider";

export interface ChoiceOption {
  id: string;
  label: string;
  /** Précision sous le libellé, en `--fg-2`. */
  description?: string;
  /** Choix attendu : bouton plein sur la ligne. Un seul au plus. */
  isPrimary?: boolean;
}

/** Détail repliable de la carte : un libellé et un contenu riche (D-448). */
export interface ChoicePromptDetails {
  /** Libellé du bouton qui déplie : « Mission proposée ». */
  label: string;
  /** Contenu, riche : Markdown de l'app, liste, texte. */
  content: ReactNode;
  /** Déplié au premier affichage. Défaut : `false`. */
  defaultExpanded?: boolean;
}

/** Réponse : une option choisie, ou un texte libre (« Autre réponse… »). */
export type ChoicePromptAnswer = { id: string } | { text: string };

export interface ChoicePromptProps {
  /** Question posée par l'agent, ou action à autoriser. */
  question: string;
  /** `question` (défaut) : « Question de l'agent » ; `permission` : « Autorisation demandée ». */
  kind?: "question" | "permission";
  /** Détail en police à chasse fixe : la commande à autoriser, par exemple. */
  detail?: string;
  /**
   * Détail repliable au contenu riche, sous la question : ce que l'agent propose de faire (« Mission proposée »).
   * Replié par défaut. Facultatif ; `detail` reste pour une commande courte en chasse fixe (D-448).
   */
  details?: ChoicePromptDetails;
  /** Options numérotées ; les 9 premières répondent aux touches 1 à 9. */
  options: ChoiceOption[];
  /** Ajoute « Autre réponse… », qui s'ouvre en champ de texte. Défaut : `true` pour une question, `false` pour une autorisation. */
  allowOther?: boolean;
  /** Reçoit l'option choisie ou le texte saisi. */
  onChoose: (answer: ChoicePromptAnswer) => void;
  /** Réponse impossible pour l'instant (l'agent écrit encore). */
  isDisabled?: boolean;
}

/** Ligne d'option : 32 px au moins, survol `--hover` (mesures de l'app de référence). */
const optionRow = "flex min-h-8 w-full cursor-default items-center gap-2 rounded-md px-2 py-1 text-start text-md";
/** Anneau de focus à l'intérieur de la ligne. */
const insetFocus = insetFocusRing;

/** Une ligne : un ou deux choix courts, sans détail ni précision, et une question qui tient sur la largeur. */
export function isShortChoice({ question, detail, details, options }: { question: string; detail?: string | undefined; details?: ChoicePromptDetails | undefined; options: readonly ChoiceOption[] }): boolean {
  return (
    !detail &&
    !details &&
    question.length <= 80 &&
    !question.includes("\n") &&
    options.length > 0 &&
    options.length <= 2 &&
    options.every((option) => !option.description && option.label.length <= 20)
  );
}

function ChoicePromptView({ question, kind = "question", detail, details, options, allowOther, onChoose, isDisabled = false }: ChoicePromptProps): ReactNode {
  const m = useMessages();
  const headingId = useId();
  const docked = useContext(ChatDockContext);
  const [other, setOther] = useState<string | null>(null);
  const otherButton = useRef<HTMLButtonElement>(null);
  const withOther = allowOther ?? kind === "question";
  const kindLabel = kind === "permission" ? m.choicePermission : m.choiceQuestion;

  // Touches 1 à 9 : seulement quand le focus est dans la carte, pas dans le champ libre.
  // Phase de capture : la recherche au clavier de la liste ne les reçoit pas.
  const onKeyDownCapture = (e: KeyboardEvent<HTMLElement>) => {
    if (isDisabled || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = e.target as HTMLElement;
    if (target.closest("textarea, input")) return;
    if (!/^[1-9]$/.test(e.key)) return;
    const option = options[Number(e.key) - 1];
    if (!option) return;
    e.preventDefault();
    e.stopPropagation();
    onChoose({ id: option.id });
  };

  const mark = (
    <span role="img" aria-label={kindLabel} className="grid size-4 shrink-0 place-items-center rounded-[4px] bg-accent text-accent-fg forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]">
      <KindMark kind={kind} />
    </span>
  );
  const frame = cx("socle-box font-sans text-fg", !docked && "rounded-composer border border-line-strong bg-soft");

  // Une ligne posée sur la saisie (D-745) : la question, puis ses boutons.
  if (other === null && isShortChoice({ question, detail, details, options }))
    return (
      <section ref={docked ? unfoldingRef : undefined} aria-labelledby={headingId} onKeyDownCapture={onKeyDownCapture} data-choice-line="" className={cx(frame, "flex flex-wrap items-center gap-x-2 gap-y-1.5 py-2 ps-3.5 pe-2")}>
        {mark}
        <p id={headingId} className="m-0 min-w-0 flex-1 basis-48 text-md font-medium text-fg">
          {question}
        </p>
        <span role="group" aria-label={m.choiceOptions} className="flex flex-wrap items-center gap-2">
          {withOther && (
            <RACButton
              ref={otherButton}
              isDisabled={isDisabled}
              onPress={() => setOther("")}
              className={cx(buttonReset, "h-7 cursor-default rounded-[6px] px-2 text-md text-fg-2 data-hovered:bg-hover data-hovered:text-fg data-disabled:opacity-40", insetFocus)}
            >
              {m.choiceOther}
            </RACButton>
          )}
          {options.map((option) => (
            <Button key={option.id} variant={option.isPrimary ? "primary" : "secondary"} isDisabled={isDisabled} onPress={() => onChoose({ id: option.id })}>
              {option.label}
            </Button>
          ))}
        </span>
      </section>
    );

  return (
    <section ref={docked ? unfoldingRef : undefined} aria-labelledby={headingId} onKeyDownCapture={onKeyDownCapture} className={cx(frame, "flex flex-col gap-2 py-2.5 ps-3.5 pe-2.5")}>
      <div className="flex items-start gap-2">
        <span className="flex h-[1.5em] items-center text-md">{mark}</span>
        <p id={headingId} className="m-0 min-w-0 flex-1 text-md leading-[1.5] font-medium text-fg">
          {question}
        </p>
      </div>
      {detail && <pre className="m-0 overflow-auto rounded-md bg-surface-side px-3 py-2 font-mono text-sm whitespace-pre-wrap text-fg [overflow-wrap:anywhere]">{detail}</pre>}
      {details && <Details {...details} />}
      {options.length > 0 && (
        <ListBox
          aria-label={m.choiceOptions}
          aria-describedby={headingId}
          selectionMode="none"
          disabledKeys={isDisabled ? options.map((o) => o.id) : []}
          onAction={(key) => onChoose({ id: String(key) })}
          className="m-0 flex flex-col gap-0.5 p-0 outline-none"
        >
          {options.map((option, index) => (
            <ListBoxItem
              key={option.id}
              id={option.id}
              textValue={option.label}
              // React Aria filtre aria-keyshortcuts : posé directement sur l'option (comme Tooltip).
              ref={(el: HTMLElement | null) => {
                if (el && index < 9) el.setAttribute("aria-keyshortcuts", String(index + 1));
              }}
              className={cx(
                optionRow,
                insetFocus,
                "text-fg data-hovered:bg-hover data-focused:bg-hover data-disabled:opacity-40",
              )}
            >
              <kbd aria-hidden="true" className={cx("grid size-5 shrink-0 place-items-center rounded-md border border-line bg-surface font-sans text-sm text-fg-2", index >= 9 && "invisible")}>
                {index + 1}
              </kbd>
              <span className="flex min-w-0 flex-col">
                <span>{option.label}</span>
                {option.description && <span className="text-sm text-fg-2">{option.description}</span>}
              </span>
            </ListBoxItem>
          ))}
        </ListBox>
      )}
      {withOther &&
        (other === null ? (
          <RACButton
            ref={otherButton}
            isDisabled={isDisabled}
            onPress={() => setOther("")}
            className={cx(buttonReset, optionRow, "text-fg-2 data-hovered:bg-hover data-disabled:opacity-40", insetFocus)}
          >
            {options.length ? m.choiceOther : m.choiceReply}
          </RACButton>
        ) : (
          <OtherAnswer
            value={other}
            onChange={setOther}
            isDisabled={isDisabled}
            onCancel={() => {
              setOther(null);
              requestAnimationFrame(() => otherButton.current?.focus());
            }}
            onSend={() => {
              if (!other.trim()) return;
              onChoose({ text: other.trim() });
            }}
          />
        ))}
    </section>
  );
}

/**
 * « ? » ou « ! » de la pastille (D-726) : tracés Lucide de `CircleHelp` et `CircleAlert`, sans leur cercle, sur la même
 * hauteur. L'encre est centrée sur la grille de 24, et le dessin remplit la pastille : ni police ni ligne de base.
 */
function KindMark({ kind }: { kind: "question" | "permission" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className="size-4">
      <path d={kind === "permission" ? "M12 7v6M12 17h.01" : "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"} />
    </svg>
  );
}

/** Détail repliable (D-448) : bouton `--fs-sm` en `--fg-2` avec chevron, contenu sur `--surface-side`, 40 % de hauteur au plus. */
function Details({ label, content, defaultExpanded = false }: ChoicePromptDetails) {
  const panel = useId();
  const [open, setOpen] = useState(defaultExpanded);
  return (
    <div data-choice-details="" className="flex flex-col gap-1">
      <RACButton
        aria-expanded={open}
        {...(open ? { "aria-controls": panel } : {})}
        onPress={() => setOpen(!open)}
        className={cx(buttonReset, "-ms-1 inline-flex min-h-7 w-fit cursor-default items-center gap-1.5 rounded-sm px-1.5 text-sm text-fg-2 data-hovered:text-fg", insetFocus)}
      >
        <ChevronDown size={12} className={cx("shrink-0 text-fg-3", !open && "-rotate-90")} />
        {label}
      </RACButton>
      {open && (
        <div
          id={panel}
          role="region"
          aria-label={label}
          className="socle-box max-h-[40vh] min-w-0 overflow-auto rounded-md bg-surface-side px-3 py-2 text-md leading-[1.5] text-fg [overflow-wrap:anywhere]"
        >
          {content}
        </div>
      )}
    </div>
  );
}

/** « Autre réponse… » ouvert : champ de texte, Entrée envoie, Maj+Entrée va à la ligne, Échap referme. */
function OtherAnswer({
  value,
  onChange,
  onCancel,
  onSend,
  isDisabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onCancel: () => void;
  onSend: () => void;
  isDisabled: boolean;
}) {
  const m = useMessages();
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => field.current?.focus(), []);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return (
    <div className="flex flex-col gap-2">
      <textarea
        ref={field}
        aria-label={m.choiceAnswer}
        value={value}
        rows={1}
        readOnly={isDisabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            onCancel();
          } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        className={cx(
          "socle-box block max-h-[40vh] w-full resize-none overflow-auto rounded-md border border-line-strong bg-field px-3 py-1.5 font-sans text-md leading-[1.5] text-fg",
          nativeFocusRing,
        )}
      />
      <div className="flex justify-end gap-2">
        <Button size="sm" onPress={onCancel}>
          {m.choiceCancel}
        </Button>
        <Button size="sm" variant="primary" onPress={onSend} isDisabled={isDisabled || !value.trim()}>
          {m.choiceSend}
        </Button>
      </div>
    </div>
  );
}

/** Question ou autorisation de l'agent, posée sur la saisie (D-377, D-745). */
export const ChoicePrompt: MemoExoticComponent<(props: ChoicePromptProps) => ReactNode> = memo(ChoicePromptView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ChoicePrompt.displayName = "ChoicePrompt";
