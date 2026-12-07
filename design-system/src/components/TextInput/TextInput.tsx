/*
 * Champ de saisie d'une ligne. Spec : TextInput.spec.md.
 * Décisions : D-022, D-130 à D-133 ; D-343 (limite dépassable), D-344 (message d'obligation) ; D-478 (focus et clavier pilotés par l'app) ;
 * D-488 (mentions « @Nom » dans le texte) ; D-519 (mot de passe avec œil).
 * Adapté du starter Tailwind de React Aria (Apache 2.0).
 */
import { useCallback, useId, useRef, useState, type Ref } from "react";
import { Button } from "react-aria-components/Button";
import { Eye, EyeOff } from "../../icons";
import { Tooltip } from "../Tooltip/Tooltip";
import { Input, TextField as RACTextField, type TextFieldProps as RACTextFieldProps } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { CharCount, FieldHelp, FieldLabel, ReadOnlyLock, defined, fieldBox, fieldRoot, withMaxLength, type FieldBaseProps } from "../Field/Field";
import { useTextMentions, type TextMentions } from "../Field/textMentions";

export interface TextInputProps extends FieldBaseProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  /**
   * Clavier adapté sur mobile ; `email` et `url` vérifient aussi le format. `password` masque la valeur, avec un
   * bouton « Afficher » au bout du champ ; ni correcteur ni autocomplétion, sauf `autoComplete` donné (D-519).
   */
  type?: "text" | "email" | "url" | "tel" | "password";
  /** Vérification de la valeur : renvoie la phrase qui dit quoi corriger, ou null (D-132). */
  validate?: (value: string) => string | null | undefined;
  /** Lecture seule (D-131). */
  isReadOnly?: boolean;
  /** Exemple de valeur, jamais une consigne. */
  placeholder?: string;
  autoComplete?: string;
  /** Longueur maximale, dépassable : au-delà, compteur en erreur et valeur refusée (D-343). */
  maxLength?: number;
  autoFocus?: boolean;
  /** Identifiant du champ saisi, pour y renvoyer depuis ailleurs (lien « Aller au champ », `aria-controls`) (D-478). */
  id?: string;
  /** Élément saisi, pour lui donner le focus depuis l'app : premier champ en erreur, retour après une action (D-478). */
  inputRef?: Ref<HTMLInputElement>;
  /** Touche pressée dans le champ : raccourci propre au formulaire (Échap annule, Ctrl+Entrée envoie) (D-478). */
  onKeyDown?: RACTextFieldProps["onKeyDown"];
  /** Le champ prend le focus : sélectionner le texte, ouvrir une aide (D-478). */
  onFocus?: () => void;
  /**
   * Mentions dans le texte (D-488) : taper @ en début de mot propose ces éléments ; le choix écrit « @Nom »
   * dans la valeur, qui reste un texte. Le champ devient un combobox ; `onKeyDown` reçoit les touches que la liste laisse.
   */
  mentions?: TextMentions;
  /**
   * `password` : valeur enregistrée hors du champ (secret). L'œil d'un champ vide la demande à l'app, la met dans le
   * champ, puis l'affiche ; `undefined` laisse le champ masqué et vide (D-547).
   */
  onReveal?: () => Promise<string | undefined> | string | undefined;
}

export function TextInput({
  label,
  hideLabel,
  description,
  error,
  isRequired,
  requiredMessage,
  isReadOnly,
  width,
  type = "text",
  placeholder,
  maxLength,
  validate,
  value,
  defaultValue,
  onChange,
  inputRef,
  mentions,
  onKeyDown,
  autoComplete,
  onReveal,
  ...rest
}: TextInputProps) {
  const [revealed, setRevealed] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const secret = type === "password";
  const m = useMessages();
  const countId = useId();
  const [inner, setInner] = useState(defaultValue ?? "");
  const text = value ?? inner;
  const over = maxLength !== undefined && text.length > maxLength;
  const setText = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };
  // Le champ garde sa propre référence (ancre des mentions) et la partage avec l'app (D-478).
  const own = useRef<HTMLInputElement>(null);
  const setRef = useCallback(
    (el: HTMLInputElement | null) => {
      own.current = el;
      if (typeof inputRef === "function") inputRef(el);
      else if (inputRef) inputRef.current = el;
    },
    [inputRef],
  );
  const mention = useTextMentions({ mentions, label, value: text, setValue: setText, onKeyDown, multiline: false, fieldRef: own });
  return (
    <RACTextField
      {...defined(rest)}
      {...defined({
        isRequired,
        isReadOnly,
        // Avec des mentions, le champ insère du texte : sa valeur est toujours pilotée (D-488).
        // Avec `onReveal`, la valeur lue s'écrit dans le champ : elle aussi est toujours pilotée (D-547).
        value: mentions || (secret && onReveal) ? text : value,
        defaultValue: mentions || (secret && onReveal) ? undefined : defaultValue,
        onKeyDown: mention.onKeyDown,
        validate: withMaxLength(validate, maxLength, m),
        isInvalid: error ? true : undefined,
        "aria-describedby": over ? countId : undefined,
      })}
      onChange={setText}
      type={secret && revealed ? "text" : type}
      {...(secret ? { autoComplete: autoComplete ?? "off", spellCheck: "false", autoCorrect: "off", autoCapitalize: "off" } : defined({ autoComplete }))}
      className={fieldRoot(width)}
    >
      <FieldLabel isRequired={isRequired} hidden={hideLabel}>{label}</FieldLabel>
      <div className="relative">
        <Input
          ref={setRef}
          {...defined({ placeholder })}
          {...mention.inputProps}
          className={cx(fieldBox({ isReadOnly }), "h-(--row-h) px-2.5 placeholder:text-fg-3", (isReadOnly || secret) && "pr-8", isReadOnly && secret && "pr-14")}
        />
        {secret && (
          // Œil au bout du champ (D-519) : bascule l'affichage, garde le focus dans le formulaire.
          <span className={cx("absolute inset-y-0 flex items-center", isReadOnly ? "right-7" : "right-1")}>
            <Tooltip content={revealed ? m.hideValue : m.showValue}>
              <Button
                aria-label={m.showValue}
                aria-pressed={revealed}
                isDisabled={revealing || Boolean(rest.isDisabled)}
                onPress={async () => {
                  // Champ vide d'une valeur enregistrée : l'app la lit d'abord (D-547).
                  if (!revealed && !text && onReveal) {
                    setRevealing(true);
                    try {
                      const stored = await onReveal();
                      if (stored === undefined) return;
                      setText(stored);
                    } finally {
                      setRevealing(false);
                    }
                  }
                  setRevealed((v) => !v);
                }}
                className={cx(buttonReset, "inline-grid size-6 place-items-center rounded-sm text-fg-2 data-hovered:bg-hover data-hovered:text-fg [&>svg]:size-3.5", focusRing)}
              >
                {revealed ? <EyeOff /> : <Eye />}
              </Button>
            </Tooltip>
          </span>
        )}
        {isReadOnly && <ReadOnlyLock />}
      </div>
      {mention.list}
      <FieldHelp
        description={description}
        error={error}
        kind={type === "email" ? "email" : type === "url" ? "url" : "text"}
        label={label}
        requiredMessage={requiredMessage}
        extra={maxLength !== undefined ? <CharCount id={countId} length={text.length} max={maxLength} hideUnder /> : undefined}
      />
    </RACTextField>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
TextInput.displayName = "TextInput";
