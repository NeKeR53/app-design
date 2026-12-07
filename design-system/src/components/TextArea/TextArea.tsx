/*
 * Champ de texte sur plusieurs lignes, qui grandit avec le texte. Spec : TextArea.spec.md.
 * Décisions : D-022, D-130 à D-133 ; D-343 (limite dépassable), D-344 (message d'obligation) ; D-478 (focus et clavier pilotés par l'app) ; D-481 (code) ;
 * D-488 (mentions « @Nom » dans le texte). Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useCallback, useId, useLayoutEffect, useRef, useState, type Ref } from "react";
import { TextArea as RACTextArea, TextField as RACTextField, type TextFieldProps as RACTextFieldProps } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { CharCount, FieldHelp, FieldLabel, ReadOnlyLock, defined, fieldBox, fieldRoot, withMaxLength, type FieldBaseProps } from "../Field/Field";
import { useTextMentions, type TextMentions } from "../Field/textMentions";

export interface TextAreaProps extends FieldBaseProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  /** Vérification de la valeur : renvoie la phrase qui dit quoi corriger, ou null (D-132). */
  validate?: (value: string) => string | null | undefined;
  /** Lecture seule (D-131). */
  isReadOnly?: boolean;
  placeholder?: string;
  /** Longueur maximale, dépassable ; affiche le compteur ; au-delà, compteur en erreur et valeur refusée (D-343). */
  maxLength?: number;
  /** Hauteur de départ, en lignes (D-133). Défaut : 3. */
  minRows?: number;
  /** Hauteur maximale, en lignes ; au-delà, le texte défile (D-133). Défaut : 10. */
  maxRows?: number;
  /** Focus à l'ouverture (premier champ d'une modale). */
  autoFocus?: boolean;
  /** Identifiant du champ saisi, pour y renvoyer depuis ailleurs (D-478). */
  id?: string;
  /** Élément saisi, pour lui donner le focus depuis l'app : premier champ en erreur, retour après une action (D-478). */
  inputRef?: Ref<HTMLTextAreaElement>;
  /** Touche pressée dans le champ : raccourci propre au formulaire (Ctrl+Entrée envoie, Échap annule) (D-478). */
  onKeyDown?: RACTextFieldProps["onKeyDown"];
  /** Le champ prend le focus (D-478). */
  onFocus?: () => void;
  /**
   * Code ou script (PowerShell, YAML) : chasse fixe, sans correction orthographique,
   * autocorrection ni majuscule automatique (D-481).
   */
  isCode?: boolean;
  /**
   * Mentions dans le texte (D-488) : taper @ en début de mot propose ces éléments ; le choix écrit « @Nom »
   * dans la valeur, qui reste un texte. `onKeyDown` reçoit les touches que la liste laisse.
   */
  mentions?: TextMentions;
}

/** Ajuste la hauteur au texte, entre minRows et maxRows lignes (D-133). */
function fit(el: HTMLTextAreaElement, minRows: number, maxRows: number) {
  const cs = getComputedStyle(el);
  const line = parseFloat(cs.lineHeight);
  const extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  el.style.height = "auto";
  const h = Math.min(Math.max(el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), line * minRows + extra), line * maxRows + extra);
  el.style.height = `${h}px`;
  el.style.overflowY = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) > h + 1 ? "auto" : "hidden";
}

export function TextArea({
  label,
  hideLabel,
  description,
  error,
  isRequired,
  requiredMessage,
  isReadOnly,
  width,
  placeholder,
  validate,
  maxLength,
  minRows = 3,
  maxRows = 10,
  value,
  defaultValue,
  onChange,
  inputRef,
  isCode = false,
  mentions,
  onKeyDown,
  ...rest
}: TextAreaProps) {
  const m = useMessages();
  const ref = useRef<HTMLTextAreaElement>(null);
  // Le champ garde sa propre référence (hauteur ajustée) et la partage avec l'app (D-478).
  const setRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      ref.current = el;
      if (typeof inputRef === "function") inputRef(el);
      else if (inputRef) inputRef.current = el;
    },
    [inputRef],
  );
  const countId = useId();
  const [inner, setInner] = useState(defaultValue ?? "");
  const text = value ?? inner;
  const resize = useCallback(() => {
    if (ref.current) fit(ref.current, minRows, maxRows);
  }, [minRows, maxRows]);
  useLayoutEffect(resize, [resize, text]);
  const setText = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  const mention = useTextMentions({ mentions, label, value: text, setValue: setText, onKeyDown, multiline: true, fieldRef: ref });
  return (
    <RACTextField
      {...defined(rest)}
      {...defined({
        isRequired,
        isReadOnly,
        // Avec des mentions, le champ insère du texte : sa valeur est toujours pilotée (D-488).
        value: mentions ? text : value,
        defaultValue: mentions ? undefined : defaultValue,
        onKeyDown: mention.onKeyDown,
        validate: withMaxLength(validate, maxLength, m), isInvalid: error ? true : undefined, "aria-describedby": maxLength ? countId : undefined })}
      onChange={setText}
      className={fieldRoot(width)}
    >
      <FieldLabel isRequired={isRequired} hidden={hideLabel}>{label}</FieldLabel>
      <div className="relative">
        <RACTextArea
          ref={setRef}
          rows={minRows}
          {...defined({ placeholder })}
          {...mention.inputProps}
          {...(isCode ? { spellCheck: false, autoCorrect: "off", autoCapitalize: "off" } : {})}
          className={cx(
            fieldBox({ isReadOnly, isCode }),
            "block resize-none px-2.5 py-1.5 leading-(--lh) placeholder:text-fg-3",
            isReadOnly && "pr-8",
          )}
        />
        {isReadOnly && <ReadOnlyLock />}
      </div>
      {mention.list}
      <FieldHelp
        description={description}
        error={error}
        label={label}
        requiredMessage={requiredMessage}
        extra={maxLength ? <CharCount id={countId} length={text.length} max={maxLength} /> : undefined}
      />
    </RACTextField>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
TextArea.displayName = "TextArea";
