/*
 * Mentions dans un champ de texte (D-488) : TextInput et TextArea avec l'option `mentions`.
 * La valeur reste un texte ; une mention s'y écrit « @Nom ». Taper @ en début de mot ouvre les suggestions
 * sous le champ : motif combobox (aria-expanded, aria-controls, aria-activedescendant), le focus reste dans le champ.
 * Les personnes citables viennent de l'app (`items`), déjà chargées ; Socle les filtre sur le texte tapé après @.
 * Spec : TextInput.spec.md et TextArea.spec.md, « Mentions ».
 */
import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject, type SyntheticEvent } from "react";
import { Popover } from "react-aria-components/Popover";
import type { TextFieldProps as RACTextFieldProps } from "react-aria-components/TextField";
import { useMessages } from "../../provider/SocleProvider";
import { cx } from "../../lib/cx";
import { TopLayer } from "../../lib/topLayer";
import { Spinner } from "../Spinner/Spinner";
import type { MentionItem } from "../MentionInput/mentions";
import { listPopoverClass, optionClass } from "./Field";

/** Personnes (ou ressources) citables dans le texte, fournies par l'app (D-488). */
export interface TextMentions {
  /** Éléments citables, déjà chargés par l'app ; filtrés sur le libellé et la description, sans casse ni accents. */
  items: readonly MentionItem[];
  /** L'app charge encore `items` : « Recherche… », annoncé ; Entrée attend. */
  isLoading?: boolean;
}

/** Suggestions affichées au plus. */
export const TEXT_MENTION_LIMIT = 8;

/** @ en début de mot, suivi du texte tapé jusqu'au curseur ; une adresse e-mail n'ouvre rien. */
const MENTION_AT = /(^|[\s([{])@([\p{L}\p{N}._-]*)$/u;
const PUNCTUATION_AFTER = /^[.,;:!?\])}]/;

export interface ActiveTextMention {
  /** Position du @. */
  start: number;
  /** Position du curseur. */
  end: number;
  /** Texte tapé après le @. */
  query: string;
}

/** Mention en cours de saisie au curseur, ou rien. */
export function activeTextMention(value: string, caret: number): ActiveTextMention | undefined {
  const at = Math.max(0, Math.min(caret, value.length));
  const match = value.slice(0, at).match(MENTION_AT);
  if (!match) return undefined;
  const query = match[2] ?? "";
  return { start: at - query.length - 1, end: at, query };
}

/** Remplace « @texte tapé » par « @Nom », suivi d'une espace sauf devant une espace ou une ponctuation ; renvoie le texte et le curseur. */
export function insertTextMention(value: string, mention: ActiveTextMention, label: string) {
  const token = `@${label}`;
  const after = value.slice(mention.end);
  const space = !after || !(/^\s/.test(after) || PUNCTUATION_AFTER.test(after)) ? " " : "";
  return { value: `${value.slice(0, mention.start)}${token}${space}${after}`, caret: mention.start + token.length + space.length };
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Field = HTMLInputElement | HTMLTextAreaElement;
type KeyHandler = NonNullable<RACTextFieldProps["onKeyDown"]>;

/**
 * Branche les mentions sur un champ : props de l'élément saisi, gestionnaire de touches pour le TextField
 * (avant celui de l'app), et liste des suggestions. Sans `mentions`, rien ne change.
 */
export function useTextMentions({
  mentions,
  label,
  value,
  setValue,
  onKeyDown,
  multiline,
  fieldRef,
}: {
  mentions: TextMentions | undefined;
  label: string;
  value: string;
  setValue: (value: string) => void;
  onKeyDown: KeyHandler | undefined;
  multiline: boolean;
  fieldRef: RefObject<Field | null>;
}) {
  const m = useMessages();
  const listId = useId();
  const [caret, setCaret] = useState<number | null>(null); // null : champ sans focus ou sélection étendue
  const [closedAt, setClosedAt] = useState<string | null>(null); // Échap ou choix : fermé jusqu'au prochain mouvement
  const pendingCaret = useRef<number | null>(null);
  const spot = `${caret}|${value}`;
  const mention = mentions && caret !== null && closedAt !== spot ? activeTextMention(value, caret) : undefined;
  const isLoading = mentions?.isLoading ?? false;
  const matches = useMemo(() => {
    if (!mention || !mentions) return [];
    const q = norm(mention.query);
    return mentions.items.filter((it) => norm(`${it.label} ${it.description ?? ""}`).includes(q)).slice(0, TEXT_MENTION_LIMIT);
  }, [mention, mentions]);
  const open = Boolean(mention);
  const [activeState, setActiveState] = useState({ key: "", i: 0 });
  const listKey = `${mention?.start}|${mention?.query}|${matches.length}`;
  const active = activeState.key === listKey ? activeState.i : 0;
  const setActive = (i: number) => setActiveState({ key: listKey, i });
  const activeItem = open ? matches[active] : undefined;

  // Après un choix : le curseur suit la mention insérée.
  useLayoutEffect(() => {
    const el = fieldRef.current;
    const at = pendingCaret.current;
    if (el === null || at === null) return;
    pendingCaret.current = null;
    el.focus();
    el.setSelectionRange(at, at);
    setCaret(at);
  }, [value, fieldRef]);

  if (!mentions) return { inputProps: {}, onKeyDown, list: null as ReactNode };

  const sync = (e: SyntheticEvent<Field>) => {
    const el = e.currentTarget;
    setCaret(el.selectionStart === el.selectionEnd ? el.selectionStart : null);
  };

  const choose = (item: MentionItem) => {
    if (!mention) return;
    const next = insertTextMention(value, mention, item.label);
    pendingCaret.current = next.caret;
    setClosedAt(`${next.caret}|${next.value}`);
    setValue(next.value);
  };

  const keyDown: KeyHandler = (e) => {
    const plain = !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (open && !e.nativeEvent.isComposing) {
      if (e.key === "Escape") {
        // Ferme la liste seulement : ni la modale ni le <dialog> ne se ferment.
        e.preventDefault();
        setClosedAt(spot);
        return;
      }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && matches.length) {
        e.preventDefault();
        setActive((active + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
        return;
      }
      if ((e.key === "Enter" || e.key === "Tab") && plain) {
        if (activeItem) {
          e.preventDefault();
          choose(activeItem);
          return;
        }
        if (e.key === "Enter" && isLoading) {
          e.preventDefault();
          return;
        }
        setClosedAt(spot);
      }
    }
    if (onKeyDown) onKeyDown(e);
    else e.continuePropagation();
  };

  const inputProps = {
    // Une ligne : combobox ; plusieurs lignes : zone de texte, un combobox ne pouvant pas être multiligne.
    ...(multiline ? { "aria-haspopup": "listbox" as const } : { role: "combobox" }),
    "aria-autocomplete": "list" as const,
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": activeItem ? `${listId}-${active}` : undefined,
    onInput: sync,
    onSelect: sync,
    onBlur: () => setCaret(null),
  };

  const list = (
    <TopLayer anchor={fieldRef}>
      <Popover
        triggerRef={fieldRef}
        isOpen={open}
        onOpenChange={(o) => !o && setClosedAt(spot)}
        isNonModal
        placement="bottom start"
        offset={4}
        containerPadding={8}
        className={listPopoverClass.replace("max-h-80", "max-h-[calc(var(--row-h)*8+10px)]")}
      >
        {/* Le clic dans la liste garde le focus dans le champ. */}
        <div id={listId} role="listbox" aria-label={m.mentionSuggestions(label)} aria-busy={isLoading || undefined} onMouseDown={(e) => e.preventDefault()}>
          {matches.map((item, i) => (
            <div
              key={item.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              data-focused={i === active || undefined}
              onMouseMove={() => i !== active && setActive(i)}
              onClick={() => choose(item)}
              className={cx(optionClass, "text-fg")}
            >
              {item.icon && <span className="inline-flex size-4 shrink-0 text-fg-2">{item.icon}</span>}
              <span className="min-w-0 shrink truncate">{item.label}</span>
              {item.description && <span className="ml-auto min-w-0 shrink-[2] truncate pl-2 text-sm text-fg-3">{item.description}</span>}
            </div>
          ))}
        </div>
        {!matches.length && (
          <div role="status" className="flex h-(--row-h) items-center gap-2 px-2.5 text-sm text-fg-3">
            {isLoading && <Spinner decorative />}
            {isLoading ? m.mentionSearching : m.mentionEmpty}
          </div>
        )}
      </Popover>
    </TopLayer>
  );

  return { inputProps, onKeyDown: keyDown, list };
}
