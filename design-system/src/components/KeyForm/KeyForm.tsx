/*
 * Donner la clé d'un service sur place, sans quitter la page. Spec : KeyForm.spec.md. Décision : D-832.
 * La clé reste dans le champ le temps de l'essai ; elle s'efface dès que l'app l'a gardée.
 */
import { memo, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MemoExoticComponent, type ReactNode } from "react";
import { AlertTriangle } from "../../icons";
import { useMessages } from "../../provider/SocleProvider";
import { Button } from "../Button/Button";
import { Select } from "../Select/Select";
import { TextInput } from "../TextInput/TextInput";

export interface KeyFormProps {
  /** Nom du champ, lu seulement : « Clé du service ». */
  label: string;
  /** Texte d'aide dans le champ : « Sa clé ». */
  placeholder?: string;
  /** À qui est la clé, quand il y a le choix. */
  service?: { label: string; value: string; options: { id: string; label: string }[]; onChange: (id: string) => void };
  /** « Essayer et garder ». */
  submitLabel: string;
  /** Essaie et garde la clé. Une promesse montre l'attente ; si elle rejette, son message s'affiche et la clé reste. */
  onSubmit: (key: string) => unknown;
  /** « Rester ici », « Plus tard ». */
  cancelLabel?: string;
  /** Aussi appelée par Échap. */
  onCancel?: () => void;
  /**
   * `false` : le champ ne prend pas le focus. Pour une clé qui manque déjà quand la page s'ouvre, ou plusieurs à la
   * suite. Défaut : `true`, l'utilisateur vient de demander ce champ (D-846).
   */
  autoFocus?: boolean;
  /** Texte d'un échec sans message. Défaut : « L'action a échoué. Réessayez. » */
  errorText?: string;
}

function KeyFormView({ label, placeholder, service, submitLabel, onSubmit, cancelLabel, onCancel, autoFocus = true, errorText }: KeyFormProps) {
  const m = useMessages();
  const [key, setKey] = useState("");
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const isGone = useRef(false);
  // L'utilisateur vient de demander ce champ : il y arrive tout de suite (sauf `autoFocus={false}`).
  useEffect(() => {
    isGone.current = false;
    if (autoFocus) field.current?.focus({ preventScroll: true });
    return () => {
      isGone.current = true;
    };
  }, [autoFocus]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    if (!key.trim()) return field.current?.focus();
    setError(null);
    setPending(true);
    const failure = await attempt(() => onSubmit(key.trim()));
    if (isGone.current) return;
    setPending(false);
    if (failure === null) setKey("");
    else setError(failure || errorText || m.actionFailed);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || !onCancel) return;
    e.preventDefault();
    e.stopPropagation();
    onCancel();
  };
  return (
    <form onSubmit={(e) => void submit(e)} onKeyDown={onKeyDown} aria-label={label} className="socle-box flex w-full min-w-0 flex-col gap-2 font-sans text-md">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {service && (
          <Select
            label={service.label}
            hideLabel
            width="sm"
            options={service.options}
            value={service.value}
            onChange={(id) => {
              if (id !== null) service.onChange(id);
            }}
            isDisabled={isPending}
          />
        )}
        <TextInput label={label} hideLabel type="password" width="md" value={key} onChange={setKey} inputRef={field} isDisabled={isPending} {...(placeholder ? { placeholder } : {})} />
        <Button type="submit" variant="primary" isPending={isPending}>
          {submitLabel}
        </Button>
        {onCancel && cancelLabel && <Button onPress={onCancel}>{cancelLabel}</Button>}
      </div>
      {error && (
        <p role="alert" className="m-0 flex items-center gap-1.5 text-sm text-danger">
          <AlertTriangle size={15} className="shrink-0" />
          {error}
        </p>
      )}
    </form>
  );
}

/** `null` : réussi ; sinon le message de l'échec, vide s'il n'en a pas. */
async function attempt(run: () => unknown): Promise<string | null> {
  try {
    await run();
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : typeof error === "string" ? error : "";
  }
}

export const KeyForm: MemoExoticComponent<(props: KeyFormProps) => ReactNode> = memo(KeyFormView);
KeyForm.displayName = "KeyForm";
