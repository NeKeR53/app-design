/*
 * Texte modifiable sur place. Spec : InlineEdit.spec.md.
 * Décisions : D-322 (apparence), D-323 (clavier et enregistrement), D-324 (texte seulement) ;
 * D-343 (limite dépassable) et D-344 (message d'obligation) ; D-587 (saisie et affichage fournis par l'app).
 * Le champ reprend les pièces internes de Field (D-130) ; il garde la police du texte affiché.
 */
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { FieldError } from "react-aria-components/FieldError";
import { Input, TextArea, TextField as RACTextField } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { CharCount, FieldLabel, fieldBox, requiredText } from "../Field/Field";

/** Ce que reçoit la saisie fournie par l'app (`renderEditor`, D-587). */
export interface InlineEditEditor<T> {
  /** Valeur en cours de saisie. */
  value: T;
  setValue: (value: T) => void;
  /** Enregistre la valeur donnée, ou la saisie en cours, comme Entrée. */
  commit: (value?: T) => void;
  /** Enregistrement en cours. */
  pending: boolean;
  /** Nom du champ, à passer comme nom accessible du contrôle. */
  label: string;
}

export interface InlineEditProps<T = string> {
  /** Valeur affichée et valeur de départ de la saisie. Une valeur autre qu'un texte demande `children` et `renderEditor`. */
  value: T;
  /** Nom du champ : nom accessible de la saisie et du bouton « Modifier « libellé » ». */
  label: string;
  /**
   * Enregistre la nouvelle valeur. Une promesse : le champ attend ; rejetée, la saisie reste
   * ouverte avec sa valeur et un message (D-323). Pas appelée si la valeur n'a pas changé.
   */
  onSave: (value: T) => void | Promise<unknown>;
  /** `line` : Entrée enregistre. `multiline` : Entrée passe à la ligne, Mod+Entrée enregistre. */
  mode?: "line" | "multiline";
  /** Texte d'invite d'une valeur vide, en gris (D-322). */
  placeholder?: string;
  /** Valeur vide refusée (D-132). */
  isRequired?: boolean;
  /** Message de la valeur vide refusée. Défaut : « Renseignez « <libellé> ». » (D-344). */
  requiredMessage?: string;
  /** Vérification : renvoie la phrase qui dit quoi corriger, ou null (D-132). */
  validate?: (value: string) => string | null | undefined;
  /** Texte simple, sans saisie. */
  isDisabled?: boolean;
  /** Ouverture pilotée par l'app (par exemple « Renommer » dans un menu), avec `onEditingChange`. */
  isEditing?: boolean;
  onEditingChange?: (isEditing: boolean) => void;
  /** Longueur maximale, dépassable : au-delà, compteur en erreur et enregistrement refusé (D-343). */
  maxLength?: number;
  /** Affichage au repos, à la place du texte de `value` : texte mis en forme, lien, pastille (D-587). */
  children?: ReactNode;
  /**
   * Saisie fournie par l'app, à la place du champ de texte : liste, date, nombre, texte avec mentions (D-587). Le
   * comportement reste celui d'InlineEdit : Entrée (Mod+Entrée en `multiline`) ou un clic ailleurs enregistre, Échap
   * annule, une promesse rejetée garde la saisie ouverte. `isRequired`, `validate` et `maxLength` ne s'appliquent pas :
   * le contrôle fourni les porte.
   */
  renderEditor?: (editor: InlineEditEditor<T>) => ReactNode;
}

/** Même boîte au repos et en saisie : le texte ne bouge pas à l'ouverture (D-322). */
const box = "-mx-[7px] -my-[3px] rounded-md border px-1.5 py-0.5";

export function InlineEdit<T = string>({
  value,
  label,
  onSave,
  mode = "line",
  placeholder,
  isRequired,
  requiredMessage,
  validate,
  isDisabled = false,
  isEditing,
  onEditingChange,
  maxLength,
  children,
  renderEditor,
}: InlineEditProps<T>) {
  const m = useMessages();
  const [ownEditing, setOwnEditing] = useState(false);
  const editing = !isDisabled && (isEditing ?? ownEditing);
  const trigger = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const setEditing = (next: boolean) => {
    if (isEditing === undefined) setOwnEditing(next);
    onEditingChange?.(next);
  };

  // Après Entrée ou Échap, le focus revient à la valeur (D-323).
  useEffect(() => {
    if (editing || !returnFocus.current) return;
    returnFocus.current = false;
    trigger.current?.focus();
  }, [editing]);

  const shown = typeof value === "string" ? value : "";
  const empty = children === undefined && shown.trim() === "";
  const text = (
    <span className={cx("block min-w-0 break-words", mode === "multiline" && children === undefined && "whitespace-pre-wrap", empty && "text-fg-3")}>
      {children ?? (empty ? (placeholder ?? "—") : shown)}
    </span>
  );
  const close = (focus: boolean) => {
    returnFocus.current = focus;
    setEditing(false);
  };

  if (isDisabled) return <span className="block min-w-0">{text}</span>;

  if (editing && renderEditor)
    return <CustomEditor value={value} label={label} mode={mode} onSave={onSave} renderEditor={renderEditor} onClose={close} />;

  if (editing)
    return (
      <Editor
        value={shown}
        label={label}
        mode={mode}
        onSave={onSave as (value: string) => void | Promise<unknown>}
        isRequired={isRequired}
        requiredMessage={requiredMessage}
        validate={validate}
        maxLength={maxLength}
        onClose={close}
      />
    );

  // Affichage fourni (D-587) : il peut porter des blocs (texte riche) et des liens.
  const Display = children === undefined ? "span" : "div";
  return (
    <Display
      className={cx(
        "socle-box relative block min-w-0 border-transparent hover:border-line-strong",
        // Anneau commun (D-425) sur la valeur : le bouton qui reçoit le focus est masqué.
        "outline-focus has-[button:focus-visible]:outline-1 has-[button:focus-visible]:outline-solid has-[button:focus-visible]:-outline-offset-1",
        box,
      )}
      onClick={(e) => {
        // Une sélection de texte dans la valeur reste une sélection.
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.anchorNode && e.currentTarget.contains(sel.anchorNode)) return;
        // Un lien ou un bouton de l'affichage fourni garde son action (D-587).
        const target = e.target instanceof Element ? e.target.closest(OWN_ACTION) : null;
        if (target && target !== trigger.current && e.currentTarget.contains(target)) return;
        setEditing(true);
      }}
    >
      {text}
      <button
        ref={trigger}
        type="button"
        className="sr-only"
        aria-keyshortcuts="F2"
        onClick={(e) => {
          e.stopPropagation();
          setEditing(true);
        }}
        onKeyDown={(e) => {
          if (e.key !== "F2") return;
          e.preventDefault();
          setEditing(true);
        }}
      >
        {m.editValue(label)}
      </button>
    </Display>
  );
}

/** Éléments qui ont leur propre action : un clic dessus n'ouvre pas la saisie. */
const OWN_ACTION = "a, button, input, select, textarea, summary, [role='button'], [role='link'], [contenteditable='true']";

const same = (a: unknown, b: unknown) => Object.is(a, b) || (typeof a === "object" && typeof b === "object" && a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b));

/**
 * Saisie fournie par l'app (D-587). Le conteneur porte le clavier (Entrée, Échap) et l'enregistrement au départ du focus.
 * Une surcouche ouverte depuis la saisie (calendrier, liste) est rendue dans un portail : son focus remonte ici par
 * l'arbre React, et le départ vers elle n'enregistre pas.
 */
/** Mémoire de la saisie fournie : dernière valeur, saisie fermée ou en cours d'enregistrement, départ du focus différé. */
class EditorMemory<T> {
  #draft: T;
  #closed = false;
  #leaving: ReturnType<typeof setTimeout> | undefined;
  constructor(value: T) {
    this.#draft = value;
  }
  draft() {
    return this.#draft;
  }
  setDraft(value: T) {
    this.#draft = value;
  }
  /** Prend la main pour fermer ou enregistrer ; `false` si c'est déjà fait. */
  claim() {
    if (this.#closed) return false;
    this.#closed = true;
    return true;
  }
  release() {
    this.#closed = false;
  }
  leave(run: () => void) {
    this.#leaving = setTimeout(() => {
      this.#leaving = undefined;
      run();
    }, 0);
  }
  cancelLeave() {
    clearTimeout(this.#leaving);
    this.#leaving = undefined;
  }
}

function CustomEditor<T>({
  value,
  label,
  mode,
  onSave,
  renderEditor,
  onClose,
}: {
  value: T;
  label: string;
  mode: "line" | "multiline";
  onSave: (value: T) => void | Promise<unknown>;
  renderEditor: (editor: InlineEditEditor<T>) => ReactNode;
  onClose: (returnFocus: boolean) => void;
}) {
  const m = useMessages();
  const [draft, setDraft] = useState(value);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Lu et écrit seulement dans les événements, jamais au rendu : `commit` passe par `renderEditor` sans ref (D-574).
  const [own] = useState(() => new EditorMemory(value));
  useEffect(() => () => own.cancelLeave(), [own]);
  // Le contrôle quitte le focus avant d'être retiré : un champ qui relit sa saisie au blur (NumberField, flushSync)
  // le fait ici, dans l'événement, et non pendant le retrait par React.
  const close = (focus: boolean) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.closest("[data-inline-editor]")) active.blur();
    onClose(focus);
  };

  const setValue = (next: T) => {
    own.setDraft(next);
    setDraft(next);
    setError(null);
  };
  const commit = async (given: T | undefined, focus: boolean) => {
    if (!own.claim()) return;
    const next = given === undefined ? own.draft() : given;
    setValue(next);
    if (same(next, value)) return close(focus);
    try {
      const result = onSave(next);
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setPending(true);
        await result;
      }
      close(focus);
    } catch {
      // La saisie reste ouverte avec sa valeur (D-323).
      own.release();
      setPending(false);
      setError(m.actionFailed);
    }
  };

  // `commit()` sans valeur enregistre la saisie en cours, comme Entrée.
  function commitFromEditor(next?: T) {
    void commit(next, true);
  }

  return (
    // Le contrôle fourni porte le rôle et le focus ; ce conteneur n'écoute que ses touches et son départ.
    <div
      data-inline-editor=""
      className={cx("flex min-w-0 flex-col gap-1", pending && "cursor-progress")}
      aria-busy={pending || undefined}
      onKeyDown={(e: KeyboardEvent) => {
        // Une liste de suggestions ouverte garde Entrée et Échap pour elle.
        if (e.nativeEvent.isComposing || e.defaultPrevented) return;
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (own.claim()) close(true);
          return;
        }
        if (e.key !== "Enter" || e.shiftKey) return;
        if (mode === "multiline" && !(e.metaKey || e.ctrlKey)) return;
        e.preventDefault();
        void commit(undefined, true);
      }}
      onFocus={() => own.cancelLeave()}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        const next = e.relatedTarget;
        if (next instanceof Node && e.currentTarget.contains(next)) return;
        own.cancelLeave();
        if (!next) {
          void commit(undefined, false);
          return;
        }
        // Le focus parti vers une surcouche de la saisie revient par onFocus avant ce délai.
        own.leave(() => void commit(undefined, false));
      }}
    >
      {renderEditor({ value: draft, setValue, commit: commitFromEditor, pending, label })}
      {error && <span className="text-sm text-danger" role="alert">{error}</span>}
    </div>
  );
}

function Editor({
  value,
  label,
  mode,
  onSave,
  isRequired,
  requiredMessage,
  validate,
  maxLength,
  onClose,
}: Required<Pick<InlineEditProps<string>, "value" | "label" | "mode" | "onSave">> & {
  isRequired: boolean | undefined;
  requiredMessage: string | undefined;
  validate: InlineEditProps<string>["validate"] | undefined;
  maxLength: number | undefined;
} & { onClose: (returnFocus: boolean) => void }) {
  const m = useMessages();
  const countId = useId();
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Fermé, ou en cours d'enregistrement : le blur qui suit n'enregistre rien de plus.
  const done = useRef(false);
  const draftRef = useRef(value);
  const root = useRef<HTMLDivElement>(null);

  // Le champ perd le focus avant de disparaître : son blur ne tombe pas pendant le rendu de React.
  const finish = (focus: boolean) => {
    done.current = true;
    const active = document.activeElement;
    if (active instanceof HTMLElement && root.current?.contains(active)) active.blur();
    onClose(focus);
  };

  const check = (v: string) => {
    if (isRequired && v.trim() === "") return requiredText(m, "text", label, requiredMessage);
    if (maxLength !== undefined && v.length > maxLength) return m.tooLong(maxLength);
    return validate?.(v) ?? null;
  };

  const commit = async (focus: boolean) => {
    if (done.current) return;
    const next = mode === "line" ? draftRef.current.trim() : draftRef.current.replace(/\s+$/, "");
    if (next === value) return finish(focus);
    const problem = check(next);
    if (problem) {
      setError(problem);
      return;
    }
    done.current = true;
    setError(null);
    try {
      const result = onSave(next);
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setPending(true);
        await result;
      }
      finish(focus);
    } catch {
      // La saisie reste ouverte avec sa valeur (D-323).
      done.current = false;
      setPending(false);
      setError(m.actionFailed);
    }
  };

  const cancel = () => {
    if (done.current) return;
    finish(true);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cancel();
      return;
    }
    if (e.key !== "Enter" || e.shiftKey) return;
    if (mode === "multiline" && !(e.metaKey || e.ctrlKey)) return;
    e.preventDefault();
    void commit(true);
  };

  const lines = draft.split("\n").length;
  const fieldClass = cx(fieldBox({ isReadOnly: false }), box, "block w-[calc(100%+14px)] max-w-none", pending && "cursor-progress");
  const font = { font: "inherit", color: "inherit" } as const;

  return (
    <RACTextField
      ref={root}
      value={draft}
      onChange={(v) => {
        draftRef.current = v;
        setDraft(v);
        if (error) setError(null);
      }}
      isReadOnly={pending}
      isInvalid={Boolean(error)}
      autoFocus
      {...(maxLength !== undefined && draft.length > maxLength ? { "aria-describedby": countId } : {})}
      onBlur={() => void commit(false)}
      className="socle-box group/field flex min-w-0 flex-col gap-1"
    >
      <FieldLabel hidden isRequired>
        {label}
      </FieldLabel>
      {mode === "multiline" ? (
        <TextArea rows={Math.min(10, Math.max(2, lines))} className={cx(fieldClass, "resize-none")} style={font} onKeyDown={onKeyDown} aria-busy={pending || undefined} />
      ) : (
        <Input className={fieldClass} style={font} onKeyDown={onKeyDown} aria-busy={pending || undefined} />
      )}
      {maxLength === undefined ? (
        <FieldError className="text-sm text-danger">{error}</FieldError>
      ) : (
        <div className="flex gap-2">
          <FieldError className="text-sm text-danger">{error}</FieldError>
          <CharCount id={countId} length={draft.length} max={maxLength} hideUnder />
        </div>
      )}
    </RACTextField>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
InlineEdit.displayName = "InlineEdit";
