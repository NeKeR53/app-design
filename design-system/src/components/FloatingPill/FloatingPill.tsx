/*
 * Pastille et carte flottantes : un assistant qui parle à l'utilisateur hors de la fenêtre de l'app, dans une fenêtre
 * transparente sans bordure posée au bas de l'écran. Spec : FloatingPill.spec.md. Décisions : D-683 à D-689.
 * - Surface sombre dans les deux modes (D-683) : `data-socle-scheme="dark"` applique les tokens du mode sombre au
 *   contenu ; Button, Badge, Avatar et Spinner y restent ceux du socle.
 * - FloatingPill (D-684) : capsule d'une ligne, cinq états (écoute, saisie, réflexion, fait, demande).
 * - FloatingCard (D-685) : la carte de question, qui grandit vers le haut depuis le bas de la fenêtre.
 */
import {
  type CSSProperties,
  type KeyboardEvent,
  type MemoExoticComponent,
  type ReactNode,
  memo,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { ListBox, ListBoxItem } from "react-aria-components/ListBox";
import { Check, X } from "../../icons";
import { cx, insetFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Avatar } from "../Avatar/Avatar";
import { Badge, type StatusTone } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { IconButton } from "../IconButton/IconButton";
import { Spinner } from "../Spinner/Spinner";

/** Une action de la pastille ou de la carte : un bouton à texte. */
export interface FloatingAction {
  id: string;
  /** Libellé visible, 20 caractères au plus (D-685) : jamais coupé. */
  label: string;
  /** L'action attendue : bouton principal. Une seule par rangée. */
  isPrimary?: boolean;
  isDisabled?: boolean;
}

/** Ce que montre la pastille compacte (D-684). */
export type FloatingPillState =
  | {
      kind: "listening";
      /** Niveaux récents du micro, de 0 à 1, du plus ancien au plus récent (7 au plus servent). Sans niveaux : les barres ondulent. */
      levels?: readonly number[];
      /** Transcription en direct ; la fin reste visible. */
      transcript?: string;
      /** Texte tant que rien n'est transcrit : « Je vous écoute… ». */
      placeholder?: string;
      /** Raccourci maintenu, déjà mis en forme (`formatShortcut`) : « ⌥ Espace ». */
      shortcut?: string;
    }
  | {
      kind: "typing";
      value: string;
      onChange: (value: string) => void;
      /** Entrée : le texte, sans espaces autour. Rien si le champ est vide. */
      onSubmit: (value: string) => void;
      placeholder?: string;
      /** Nom accessible du champ. Défaut : « Votre message » (i18n). */
      label?: string;
    }
  | {
      kind: "thinking";
      /** Défaut : « Réflexion en cours… » (i18n). */
      label?: string;
    }
  | {
      kind: "done";
      /** « Envoyé à Paul ». */
      message: string;
      /** Annulation possible jusqu'à `expiresAt` (D-688). */
      undo?: FloatingUndo;
    }
  | {
      kind: "ask";
      /** « Je l'envoie ? » */
      message: string;
      /** 3 au plus. */
      actions: readonly FloatingAction[];
      /** Indice en `--fg-2` après les boutons : « ou dites « envoie » ». */
      hint?: string;
    };

/** Annulation d'une action déjà faite (D-688). L'app tient le minuteur qui la rend définitive ; la pastille décompte. */
export interface FloatingUndo {
  onUndo: () => void;
  /** Fin du délai, en millisecondes depuis l'époque (`Date.now() + 5000`). À zéro, le bouton disparaît. */
  expiresAt: number;
  /** Défaut : « Annuler » (i18n). */
  label?: string;
}

export interface FloatingPillProps {
  /** Nom de l'agent ou de l'app : nom accessible de la pastille et initiales de l'avatar. */
  name: string;
  /** Image de l'avatar, 24 px. */
  avatarSrc?: string;
  state: FloatingPillState;
  /** Questions en attente derrière celle-ci : « +2 » en haut à droite. */
  pending?: number;
  /** Clic sur une action de l'état `ask`. */
  onAction?: (id: string) => void;
  /** Échap, quand le focus est dans la pastille. */
  onDismiss?: () => void;
}

/** Surface commune : sombre dans les deux modes (D-683), ombre flottante, entrée par le bas (D-014). */
const surface =
  "socle-box socle-toast-in relative isolate border border-solid border-line bg-float-bg font-sans text-fg shadow-float forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]";

/** Compteur « +2 » posé sur le bord haut (D-685). */
function PendingCount({ n }: { n: number }) {
  const m = useMessages();
  if (n <= 0) return null;
  return (
    <span
      role="img"
      aria-label={m.floatingPending(n)}
      className="absolute -top-2 end-3 rounded-full border border-solid border-line bg-field px-1.5 text-xs leading-[18px] font-semibold text-fg tabular-nums"
    >
      +{n}
    </span>
  );
}

const BARS = 7;

/** Flux de la voix (D-689) : barres qui suivent les niveaux donnés, ou qui ondulent sans niveaux. */
function VoiceLevels({ levels, still = false }: { levels?: readonly number[] | undefined; still?: boolean }) {
  const m = useMessages();
  const recent = levels ? levels.slice(-BARS) : null;
  return (
    <span role={still ? undefined : "img"} aria-label={still ? undefined : m.floatingListening} aria-hidden={still || undefined} className="flex h-5 shrink-0 items-center gap-[3px]">
      {Array.from({ length: still ? 3 : BARS }, (_, i) => {
        const level = still ? [0.15, 0.4, 0.1][i] : recent ? (recent[i - (BARS - recent.length)] ?? 0) : 0;
        const style = { "--socle-level": Math.min(1, Math.max(0, level ?? 0)).toFixed(2), animationDelay: `${(i * 0.13) % 0.4}s` } as CSSProperties;
        return (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: barres fixes, sans identité propre.
            key={i}
            data-idle={!still && !recent ? "" : undefined}
            style={style}
            className={cx("socle-voice-bar block w-[3px] rounded-full", still ? "bg-fg-2" : "bg-fg")}
          />
        );
      })}
    </span>
  );
}

/** Transcription : une ligne ; si elle déborde, la fin reste visible et le début s'efface (D-684). */
function Transcript({ text, placeholder }: { text?: string | undefined; placeholder?: string | undefined }) {
  const box = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // Le texte déborde à gauche (justify-end) : scrollWidth ne le compte pas, on compare la largeur du texte.
    const check = () => setOverflow(((el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) > el.clientWidth + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={box} aria-live="polite" data-overflow={overflow || undefined} className={cx("flex min-w-0 flex-1 justify-end overflow-hidden", overflow && "socle-transcript")}>
      <span className={cx("whitespace-nowrap", text ? "text-fg" : "text-fg-2")}>{text || placeholder}</span>
    </span>
  );
}

/** Secondes restantes avant `expiresAt`, arrondies au-dessus. */
const secondsLeft = (expiresAt: number) => Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));

/** « Annuler · 5 s » : décompte affiché, retiré à zéro (D-688). */
function UndoButton({ undo }: { undo: FloatingUndo }) {
  const m = useMessages();
  const [left, setLeft] = useState(() => secondsLeft(undo.expiresAt));
  useEffect(() => {
    const tick = () => setLeft(secondsLeft(undo.expiresAt));
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [undo.expiresAt]);
  if (left <= 0) return null;
  const label = undo.label ?? m.floatingUndo;
  return (
    <Button size="sm" onPress={undo.onUndo} aria-label={label}>
      {m.floatingUndoCountdown(label, left)}
    </Button>
  );
}

function Actions({ actions, onAction }: { actions: readonly FloatingAction[]; onAction?: ((id: string) => void) | undefined }) {
  return (
    <>
      {actions.map((a) => (
        <Button key={a.id} size="sm" variant={a.isPrimary ? "primary" : "secondary"} isDisabled={a.isDisabled ?? false} onPress={() => onAction?.(a.id)}>
          {a.label}
        </Button>
      ))}
    </>
  );
}

/** Champ de saisie au clavier de la pastille : il prend le focus à l'ouverture, Entrée envoie. */
function TypingField({ state }: { state: Extract<FloatingPillState, { kind: "typing" }> }) {
  const m = useMessages();
  return (
    <input
      // biome-ignore lint/a11y/noAutofocus: la pastille s'ouvre en saisie au clavier à la demande de l'utilisateur.
      autoFocus
      type="text"
      aria-label={state.label ?? m.floatingMessage}
      placeholder={state.placeholder}
      value={state.value}
      onChange={(e) => state.onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
        e.preventDefault();
        const text = state.value.trim();
        if (text) state.onSubmit(text);
      }}
      className="min-w-[240px] flex-1 border-0 bg-transparent p-0 font-sans text-md text-fg outline-none placeholder:text-fg-3"
    />
  );
}

function FloatingPillView({ name, avatarSrc, state, pending = 0, onAction, onDismiss }: FloatingPillProps) {
  const m = useMessages();
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Escape" || !onDismiss) return;
    e.preventDefault();
    e.stopPropagation();
    onDismiss();
  };
  return (
    <section
      aria-label={name}
      data-socle-scheme="dark"
      data-state={state.kind}
      onKeyDown={onKeyDown}
      className={cx(surface, "inline-flex min-h-10 max-w-[var(--float-pill-max)] items-center gap-2.5 rounded-full py-1.5 ps-1.5 pe-2 text-md")}
    >
      <Avatar name={name} size="sm" {...(avatarSrc ? { src: avatarSrc } : {})} />
      {state.kind === "listening" && (
        <>
          <VoiceLevels levels={state.levels} />
          <Transcript text={state.transcript} placeholder={state.placeholder} />
          {state.shortcut && (
            <kbd className="shrink-0 rounded-sm border border-solid border-line px-1.5 font-sans text-xs leading-[18px] whitespace-nowrap text-fg-2">{state.shortcut}</kbd>
          )}
        </>
      )}
      {state.kind === "typing" && <TypingField state={state} />}
      {state.kind === "thinking" && (
        <span role="status" className="flex items-center gap-2 pe-1 text-fg-2">
          <Spinner size="sm" decorative />
          {state.label ?? m.floatingThinking}
        </span>
      )}
      {state.kind === "done" && (
        <>
          <span role="status" className="flex min-w-0 items-center gap-1.5">
            <span className="min-w-0">{state.message}</span>
            <Check size={16} className="shrink-0 text-success" />
          </span>
          {state.undo && <UndoButton undo={state.undo} />}
        </>
      )}
      {state.kind === "ask" && (
        <>
          <span role="status" className="min-w-0">
            {state.message}
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <Actions actions={state.actions} onAction={onAction} />
          </span>
          {state.hint && <span className="shrink-0 text-sm whitespace-nowrap text-fg-2">{state.hint}</span>}
        </>
      )}
      <PendingCount n={pending} />
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------------ */

/** Élément numéroté d'une carte (D-685) : titre ≤ 50 caractères, détail ≤ 70, jamais coupés. */
export interface FloatingCardItem {
  id: string;
  title: string;
  detail?: string;
  /** Étiquette d'état à droite : `Badge` du socle. */
  status?: { label: string; tone?: StatusTone };
  isDisabled?: boolean;
}

/** Choix court d'une carte : libellé ≤ 20 caractères, sous-libellé facultatif. */
export interface FloatingCardChoice {
  id: string;
  label: string;
  description?: string;
}

export interface FloatingCardProps {
  /** Nom de l'agent : en-tête, initiales de l'avatar. */
  name: string;
  avatarSrc?: string;
  /** Contexte après le nom, en `--fg-2` : « 2 nouveaux tickets ». */
  context?: string;
  /** La question, 120 caractères au plus. */
  question: string;
  /** Éléments numérotés, 4 au plus. Exclusif avec `choices`. */
  items?: readonly FloatingCardItem[];
  /** Élément choisi (à la voix ou au clic) : bord `--accent`. */
  selectedId?: string | null;
  /** Clic, Entrée ou touche de son numéro sur un élément. */
  onSelect?: (id: string) => void;
  /** Choix courts en grille, 4 au plus. Exclusif avec `items`. */
  choices?: readonly FloatingCardChoice[];
  /** Clic, Entrée ou touche de son numéro sur un choix : la réponse part tout de suite. */
  onChoose?: (id: string) => void;
  /** Rangée d'actions, 3 au plus. */
  actions?: readonly FloatingAction[];
  onAction?: (id: string) => void;
  /** Indice à droite des actions. Défaut : « Répondre à la voix » (i18n) ; `false` le retire. */
  voiceHint?: string | false;
  /** Questions en attente derrière celle-ci : « +2 ». */
  pending?: number;
  /** Bouton « Fermer » de l'en-tête et Échap. */
  onClose?: () => void;
  /** Réponse impossible pour l'instant : éléments, choix et actions inactifs. */
  isDisabled?: boolean;
}

const COLS: Record<number, string> = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" };

function FloatingCardView({
  name,
  avatarSrc,
  context,
  question,
  items,
  selectedId,
  onSelect,
  choices,
  onChoose,
  actions,
  onAction,
  voiceHint,
  pending = 0,
  onClose,
  isDisabled = false,
}: FloatingCardProps) {
  const m = useMessages();
  const questionId = useId();
  const hint = voiceHint === false ? null : (voiceHint ?? m.floatingVoiceHint);
  const list = items ?? [];
  const opts = choices ?? [];

  // Touches 1 à 9 : l'élément ou le choix de ce numéro, quand le focus est dans la carte.
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape" && onClose) {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (isDisabled || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !/^[1-9]$/.test(e.key)) return;
    if ((e.target as HTMLElement).closest("input, textarea")) return;
    const index = Number(e.key) - 1;
    const item = list[index];
    const choice = opts[index];
    if (item && !item.isDisabled && onSelect) onSelect(item.id);
    else if (choice && onChoose) onChoose(choice.id);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <section
      aria-labelledby={questionId}
      data-socle-scheme="dark"
      onKeyDownCapture={onKeyDown}
      className={cx(surface, "flex w-[var(--float-card-w)] max-w-full flex-col gap-2.5 rounded-float p-3 text-md")}
    >
      <header className="flex min-h-6 items-center gap-2">
        <Avatar name={name} size="sm" {...(avatarSrc ? { src: avatarSrc } : {})} />
        <span className="shrink-0 font-semibold">{name}</span>
        {context && <span className="min-w-0 text-fg-2">· {context}</span>}
        {onClose && (
          <span className="ms-auto -me-1 shrink-0">
            <IconButton icon={<X />} label={m.floatingClose} onPress={onClose} tooltipPlacement="top" />
          </span>
        )}
      </header>
      <p id={questionId} className="m-0 text-lg leading-[1.4] [overflow-wrap:anywhere]">
        {question}
      </p>
      {list.length > 0 && (
        <ListBox
          aria-label={m.floatingItems}
          aria-describedby={questionId}
          selectionMode="single"
          selectedKeys={selectedId ? [selectedId] : []}
          // Sélection tenue par l'app : un clic sur l'élément déjà choisi ne le retire pas.
          onSelectionChange={(keys) => {
            if (keys === "all") return;
            const [key] = [...keys];
            if (key !== undefined) onSelect?.(String(key));
          }}
          disabledKeys={isDisabled ? list.map((i) => i.id) : list.filter((i) => i.isDisabled).map((i) => i.id)}
          className="m-0 flex flex-col gap-1.5 p-0 outline-none"
        >
          {list.map((item, index) => (
            <ListBoxItem
              key={item.id}
              id={item.id}
              textValue={item.title}
              ref={(el: HTMLElement | null) => {
                if (el && index < 9) el.setAttribute("aria-keyshortcuts", String(index + 1));
              }}
              className={cx(
                "flex cursor-default items-start gap-2.5 rounded-lg border border-solid border-transparent bg-surface-side px-2.5 py-2 text-start text-fg",
                "data-hovered:bg-hover data-selected:border-accent data-selected:shadow-[inset_0_0_0_1px_var(--accent)] data-disabled:opacity-40",
                "forced-colors:data-selected:border-[Highlight]",
                insetFocusRing,
              )}
            >
              <kbd aria-hidden="true" className={cx("grid size-5 shrink-0 place-items-center rounded-md bg-field font-sans text-xs font-semibold text-fg", index >= 9 && "invisible")}>
                {index + 1}
              </kbd>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold [overflow-wrap:anywhere]">{item.title}</span>
                {item.detail && <span className="text-sm text-fg-2 [overflow-wrap:anywhere]">{item.detail}</span>}
              </span>
              {item.status && (
                <span className="shrink-0 self-center">
                  <Badge tone={item.status.tone ?? "neutral"}>{item.status.label}</Badge>
                </span>
              )}
            </ListBoxItem>
          ))}
        </ListBox>
      )}
      {list.length === 0 && opts.length > 0 && (
        <div role="group" aria-label={m.floatingChoices} className={cx("grid gap-1.5", COLS[opts.length] ?? "grid-cols-4")}>
          {opts.map((choice, index) => (
            <RACButton
              key={choice.id}
              isDisabled={isDisabled}
              onPress={() => onChoose?.(choice.id)}
              aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
              className={cx(
                "socle-btn flex min-h-12 cursor-default flex-col items-center justify-center gap-0.5 rounded-lg bg-surface-side px-1.5 py-2 text-center text-md text-fg",
                "data-hovered:bg-hover data-pressed:bg-selected data-disabled:opacity-40",
                insetFocusRing,
              )}
            >
              <span className="[overflow-wrap:anywhere]">{choice.label}</span>
              {choice.description && <span className="text-xs text-fg-2 [overflow-wrap:anywhere]">{choice.description}</span>}
            </RACButton>
          ))}
        </div>
      )}
      {((actions && actions.length > 0) || hint) && (
        <footer className="flex flex-wrap items-center gap-1.5">
          {actions && <Actions actions={isDisabled ? actions.map((a) => ({ ...a, isDisabled: true })) : actions} onAction={onAction} />}
          {hint && (
            <span className="ms-auto flex items-center gap-1.5 text-sm text-fg-2">
              <VoiceLevels still />
              {hint}
            </span>
          )}
        </footer>
      )}
      <PendingCount n={pending} />
    </section>
  );
}

/** Pastille compacte flottante : écoute, saisie, réflexion, fait, demande (D-684). Spec : FloatingPill.spec.md. */
export const FloatingPill: MemoExoticComponent<(props: FloatingPillProps) => ReactNode> = memo(FloatingPillView);
/** Carte de question flottante : question, éléments numérotés ou choix courts, actions (D-685). Spec : FloatingPill.spec.md. */
export const FloatingCard: MemoExoticComponent<(props: FloatingCardProps) => ReactNode> = memo(FloatingCardView);

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
FloatingPill.displayName = "FloatingPill";
FloatingCard.displayName = "FloatingCard";
PendingCount.displayName = "PendingCount";
VoiceLevels.displayName = "VoiceLevels";
Transcript.displayName = "Transcript";
UndoButton.displayName = "UndoButton";
Actions.displayName = "Actions";
TypingField.displayName = "TypingField";
