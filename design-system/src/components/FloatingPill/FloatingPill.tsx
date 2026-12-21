/*
 * Pastille et carte flottantes : un assistant qui parle à l'utilisateur hors de la fenêtre de l'app, dans une fenêtre
 * transparente sans bordure posée au bas de l'écran. Spec : FloatingPill.spec.md. Décisions : D-683 à D-689.
 * - Surface sombre dans les deux modes (D-683) : `data-socle-scheme="dark"` applique les tokens du mode sombre au
 *   contenu ; Button, Badge, Avatar et Spinner y restent ceux du socle.
 * - FloatingPill (D-684) : capsule d'une ligne, cinq états (écoute, saisie, réflexion, fait, demande).
 * - Conversation à la voix (D-694) : état `speaking` (l'assistant parle, flux de sa voix à l'accent) et actions
 *   facultatives pendant l'écoute et la réflexion (« Terminer »).
 * - Largeur propre (D-701) : pastille et carte ne se compriment jamais à la largeur de leur fenêtre ; une fenêtre
 *   qui suit la taille du contenu le mesure donc toujours juste.
 * - FloatingCard (D-685) : la carte de question, qui grandit vers le haut depuis le bas de la fenêtre.
 * - Activités en arrière-plan (D-690, D-707) : état `activity`, une activité sur deux lignes courtes, avec ses actions.
 * - FloatingAgents (D-707) : la petite pastille du haut, tout ce qui tourne et que la surface du bas ne montre pas.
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
import { BookOpen, Check, Clock, Pencil, Search, X } from "../../icons";
import { cx, insetFocusRing } from "../../lib/cx";
import type { Hue } from "../../lib/hue";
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
  /** Icône à la place du texte (D-707) : bouton rond, `label` devient son nom et son info-bulle. */
  icon?: ReactNode;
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
      /** Actions après la transcription, 2 au plus (« Terminer ») : conversation à la voix qui dure (D-694). */
      actions?: readonly FloatingAction[];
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
      /** Actions après le libellé, 2 au plus (« Terminer ») (D-694). */
      actions?: readonly FloatingAction[];
    }
  | {
      kind: "speaking";
      /** Ce que l'assistant dit, sur 480 px au plus : il va à la ligne, jamais coupé. */
      message?: string;
      /** Niveaux récents de sa voix, de 0 à 1 ; sans eux, les barres ondulent. */
      levels?: readonly number[];
      /** Actions après le message, 2 au plus (« Terminer ») (D-694). */
      actions?: readonly FloatingAction[];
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
    }
  | {
      kind: "activity";
      /** L'activité montrée, avec ses actions (`activity.actions`). Les autres vont dans `FloatingAgents` (D-707). */
      activity: FloatingActivity;
      /** Avatar de l'agent qui la mène, s'il n'est pas `name` : icône et teinte. */
      icon?: ReactNode;
      hue?: Hue;
    };

/** Genre d'une activité : il choisit le signe et son animation (D-690). */
export type FloatingActivityKind = "listening" | "reading" | "writing" | "searching" | "waiting" | "working";

/** Une activité en arrière-plan de l'assistant (D-690) : écouter, lire, écrire, chercher, attendre, travailler. */
export interface FloatingActivity {
  id: string;
  kind: FloatingActivityKind;
  /** Libellé court, 40 caractères au plus, contrôlé par l'app : jamais coupé. « J'écoute la réunion ». */
  label: string;
  /** Précision sous le libellé, 70 caractères au plus : « Point d'équipe · 3 voix ». */
  detail?: string;
  /** Avancement de 0 à 1 ; sans lui, rien n'est montré. */
  progress?: number;
  /** Niveaux récents du son (genre `listening`), de 0 à 1 ; sans eux, les barres ondulent. */
  levels?: readonly number[];
  /** Début, en millisecondes depuis l'époque : « Depuis 12 min ». */
  startedAt?: number;
  /** Actions à droite, 2 au plus : « Arrêter », « Ouvrir ». */
  actions?: readonly FloatingAction[];
}

/** Annulation d'une action déjà faite (D-688). L'app tient le minuteur qui la rend définitive ; la pastille décompte. */
export interface FloatingUndo {
  onUndo: () => void;
  /** Fin du délai, en millisecondes depuis l'époque (`Date.now() + 5000`). À zéro, le bouton disparaît. */
  expiresAt: number;
  /** Défaut : « Annuler » (i18n). */
  label?: string;
}

/** Un élément de la pastille du haut (D-707) : un agent au travail, ou une activité de l'assistant. */
export interface FloatingAgent {
  id: string;
  /** Nom de l'agent, ou libellé de l'activité, 40 caractères au plus. */
  name: string;
  /** Ce qu'il fait, en `--fg-2`, 40 caractères au plus : « 2/3 · Écrire la page ». */
  note?: string;
  avatarSrc?: string;
  /** Icône à la place des initiales, comme `Avatar`. */
  icon?: ReactNode;
  hue?: Hue;
  /** Signe d'activité à la place de l'avatar : une activité de l'assistant lui-même. */
  sign?: FloatingActivityKind;
  /** Niveaux du son, avec `sign="listening"`. */
  levels?: readonly number[];
  /** Rien à montrer dessous : l'élément ne se clique pas, même avec `onSelect`. */
  isStatic?: boolean;
}

export interface FloatingAgentsProps {
  /** Du plus important au moins important. Vide : rien ne s'affiche. */
  agents: readonly FloatingAgent[];
  /** Clic sur un élément : l'app montre son activité et ses actions. Sans elle, rien ne se clique. */
  onSelect?: (id: string) => void;
  /** Élément dont l'activité est montrée dessous. */
  selectedId?: string | null;
}

export interface FloatingPillProps {
  /** Nom de l'agent ou de l'app : nom accessible de la pastille et initiales de l'avatar. */
  name: string;
  /** Image de l'avatar, 24 px. */
  avatarSrc?: string;
  state: FloatingPillState;
  /** Questions en attente derrière celle-ci : « +2 » à droite, dans la ligne. */
  pending?: number;
  /** Clic sur une action : états `ask` et `activity`, ou actions de `listening`, `thinking` et `speaking` (D-694). */
  onAction?: (id: string) => void;
  /** Échap, quand le focus est dans la pastille. */
  onDismiss?: () => void;
}

/** Surface commune : sombre dans les deux modes (D-683), sans ombre (D-705), entrée par le bas (D-014). */
const surface =
  "socle-box socle-toast-in relative isolate border border-solid border-line bg-float-bg font-sans text-fg forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]";

/** Compteur « +2 », dans la ligne, centré avec le reste (D-704). */
function PendingCount({ n }: { n: number }) {
  const m = useMessages();
  if (n <= 0) return null;
  return (
    <span
      role="img"
      aria-label={m.floatingPending(n)}
      className="shrink-0 rounded-full bg-field px-2 text-xs leading-5 font-semibold text-fg tabular-nums"
    >
      +{n}
    </span>
  );
}

const BARS = 7;

/** Flux de la voix (D-689) : barres qui suivent les niveaux donnés, ou qui ondulent sans niveaux. */
function VoiceLevels({ levels, still = false, speaking = false }: { levels?: readonly number[] | undefined; still?: boolean; speaking?: boolean }) {
  const m = useMessages();
  const recent = levels ? levels.slice(-BARS) : null;
  return (
    <span role={still ? undefined : "img"} aria-label={still ? undefined : speaking ? m.floatingSpeaking : m.floatingListening} aria-hidden={still || undefined} className="flex h-5 shrink-0 items-center gap-[3px]">
      {Array.from({ length: still ? 3 : BARS }, (_, i) => {
        const level = still ? [0.15, 0.4, 0.1][i] : recent ? (recent[i - (BARS - recent.length)] ?? 0) : 0;
        const style = { "--socle-level": Math.min(1, Math.max(0, level ?? 0)).toFixed(2), animationDelay: `${(i * 0.13) % 0.4}s` } as CSSProperties;
        return (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: barres fixes, sans identité propre.
            key={i}
            data-idle={!still && !recent ? "" : undefined}
            style={style}
            className={cx("socle-voice-bar block w-[3px] rounded-full", still ? "bg-fg-2" : speaking ? "bg-accent forced-colors:bg-[CanvasText]" : "bg-fg")}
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
      {actions.map((a) =>
        a.icon ? (
          <span key={a.id} title={a.label} className="inline-flex shrink-0">
            <RACButton
              aria-label={a.label}
              isDisabled={a.isDisabled ?? false}
              onPress={() => onAction?.(a.id)}
              className={cx("socle-btn grid size-7 cursor-default place-items-center rounded-full bg-field text-fg data-hovered:bg-hover data-pressed:bg-selected data-disabled:opacity-40 [&>svg]:size-3.5", insetFocusRing)}
            >
              {a.icon}
            </RACButton>
          </span>
        ) : (
          <Button key={a.id} size="sm" variant={a.isPrimary ? "primary" : "secondary"} isDisabled={a.isDisabled ?? false} onPress={() => onAction?.(a.id)}>
            {a.label}
          </Button>
        ),
      )}
    </>
  );
}

/** Actions facultatives de l'écoute, de la réflexion et de la parole (D-694) : 2 au plus, après le contenu. */
function PillActions({ actions, onAction }: { actions?: readonly FloatingAction[] | undefined; onAction?: ((id: string) => void) | undefined }) {
  if (!actions || actions.length === 0) return null;
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <Actions actions={actions.slice(0, 2)} onAction={onAction} />
    </span>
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

const KIND_ICONS = { reading: BookOpen, writing: Pencil, searching: Search, waiting: Clock } as const;

/** Signe d'une activité (D-690) : flux du son pour l'écoute, icône qui bat pour lire, écrire, chercher, attendre, roue sinon. */
function ActivitySign({ activity }: { activity: FloatingActivity }) {
  if (activity.kind === "listening") return <VoiceLevels levels={activity.levels} />;
  if (activity.kind === "working") return <Spinner size="sm" decorative />;
  const Icon = KIND_ICONS[activity.kind];
  return (
    <span aria-hidden="true" className="socle-pulse grid size-5 shrink-0 place-items-center text-fg">
      <Icon size={16} />
    </span>
  );
}

/** Avancement ramené entre 0 et 100. */
const percent = (progress: number) => Math.round(Math.min(1, Math.max(0, progress)) * 100);

/** Minutes écoulées depuis `startedAt`, rafraîchies toutes les 30 s. */
function useMinutesSince(startedAt: number | undefined): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt === undefined) return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [startedAt]);
  return startedAt === undefined ? null : Math.max(0, Math.floor((now - startedAt) / 60_000));
}

/** Contenu de l'état `activity` (D-707) : signe, libellé, puis précision, durée et avancement dessous ; actions à droite. */
function ActivityContent({ activity, onAction }: { activity: FloatingActivity; onAction?: ((id: string) => void) | undefined }) {
  const m = useMessages();
  const minutes = useMinutesSince(activity.startedAt);
  const second = [
    activity.detail,
    activity.progress === undefined ? undefined : `${percent(activity.progress)} %`,
    minutes === null ? undefined : m.floatingActivityElapsed(minutes),
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <ActivitySign activity={activity} />
      <span role="status" className="flex min-w-0 flex-1 flex-col leading-[1.35]">
        <span className="font-semibold [overflow-wrap:anywhere]">{activity.label}</span>
        {second && <span className="text-sm text-fg-2 [overflow-wrap:anywhere]">{second}</span>}
      </span>
      {activity.actions && activity.actions.length > 0 && (
        <span className="flex shrink-0 items-center gap-1.5 ps-2">
          <Actions actions={activity.actions.slice(0, 2)} onAction={onAction} />
        </span>
      )}
    </>
  );
}

/** Vrai quand la ligne finit par un texte : il s'écarte plus du bord arrondi qu'un bouton. */
function endsWithText(state: FloatingPillState, pending: number): boolean {
  if (pending > 0) return false;
  if (state.kind === "ask") return state.actions.length === 0 || Boolean(state.hint);
  if (state.kind === "done") return !state.undo;
  if (state.kind === "activity") return !state.activity.actions?.length;
  if (state.kind === "typing") return true;
  return !state.actions?.length;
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
      className={cx(
        surface,
        "inline-flex min-h-10 w-max max-w-[var(--float-pill-max)] shrink-0 items-center gap-2.5 py-1.5 ps-2 text-md",
        // Texte sur deux lignes : le rayon reste celui d'une capsule, sans mordre sur le contenu (D-707).
        "rounded-[26px]",
        state.kind === "activity" && "min-w-[300px]",
        endsWithText(state, pending) ? "pe-3.5" : "pe-2",
      )}
    >
      <Avatar
        name={name}
        size="sm"
        {...(avatarSrc ? { src: avatarSrc } : {})}
        {...(state.kind === "activity" && state.icon ? { icon: state.icon } : {})}
        {...(state.kind === "activity" && state.hue !== undefined ? { hue: state.hue } : {})}
      />
      {state.kind === "listening" && (
        <>
          <VoiceLevels levels={state.levels} />
          <Transcript text={state.transcript} placeholder={state.placeholder} />
          {state.shortcut && (
            <kbd className="shrink-0 rounded-sm border border-solid border-line px-1.5 font-sans text-xs leading-[18px] whitespace-nowrap text-fg-2">{state.shortcut}</kbd>
          )}
          <PillActions actions={state.actions} onAction={onAction} />
        </>
      )}
      {state.kind === "typing" && <TypingField state={state} />}
      {state.kind === "thinking" && (
        <span role="status" className="flex min-w-0 items-center gap-2 text-fg-2">
          <Spinner size="sm" decorative />
          {state.label ?? m.floatingThinking}
        </span>
      )}
      {state.kind === "thinking" && <PillActions actions={state.actions} onAction={onAction} />}
      {state.kind === "speaking" && (
        <>
          <VoiceLevels levels={state.levels} speaking />
          <span role="status" className="min-w-0">
            {state.message}
          </span>
          <PillActions actions={state.actions} onAction={onAction} />
        </>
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
          {state.actions.length > 0 && (
            <span className="flex shrink-0 items-center gap-1.5">
              <Actions actions={state.actions} onAction={onAction} />
            </span>
          )}
          {state.hint && <span className="shrink-0 text-sm whitespace-nowrap text-fg-2">{state.hint}</span>}
        </>
      )}
      {state.kind === "activity" && <ActivityContent activity={state.activity} onAction={onAction} />}
      <PendingCount n={pending} />
    </section>
  );
}

/** Pastille du haut (D-707) : chaque agent ou activité en un mot, à la suite ; elle passe à la ligne au-delà de 480 px. */
function FloatingAgentsView({ agents, onSelect, selectedId }: FloatingAgentsProps) {
  const m = useMessages();
  if (agents.length === 0) return null;
  return (
    <section aria-label={m.floatingAgents} data-socle-scheme="dark" className={cx(surface, "w-max max-w-[var(--float-pill-max)] shrink-0 rounded-[17px] p-1 text-sm")}>
      <ul className="m-0 flex max-h-[108px] list-none flex-wrap items-center justify-center gap-1 overflow-y-auto p-0">
        {agents.map((agent) => (
          <li key={agent.id} className="min-w-0">
            <AgentChip agent={agent} onSelect={onSelect} isSelected={agent.id === selectedId} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function AgentChip({ agent, onSelect, isSelected }: { agent: FloatingAgent; onSelect?: ((id: string) => void) | undefined; isSelected: boolean }) {
  const content = (
    <>
      {agent.sign ? (
        <ActivitySign activity={{ id: agent.id, kind: agent.sign, label: agent.name, ...(agent.levels ? { levels: agent.levels } : {}) }} />
      ) : (
        <span aria-hidden="true" className="inline-flex shrink-0">
          <Avatar
            name={agent.name}
            size="sm"
            {...(agent.avatarSrc ? { src: agent.avatarSrc } : {})}
            {...(agent.icon ? { icon: agent.icon } : {})}
            {...(agent.hue !== undefined ? { hue: agent.hue } : {})}
          />
        </span>
      )}
      <span className="min-w-0 [overflow-wrap:anywhere]">
        <span className="font-semibold">{agent.name}</span>
        {agent.note && <span className="text-fg-2"> {agent.note}</span>}
      </span>
    </>
  );
  const layout = cx("flex min-h-6 min-w-0 items-center gap-2 rounded-full pe-2.5 text-start", agent.sign ? "ps-2" : "ps-0");
  if (!onSelect || agent.isStatic) return <span className={layout}>{content}</span>;
  return (
    <RACButton
      onPress={() => onSelect(agent.id)}
      aria-pressed={isSelected}
      className={cx("socle-btn cursor-default bg-transparent text-sm text-fg data-hovered:bg-hover", isSelected && "bg-selected", layout, insetFocusRing)}
    >
      {content}
    </RACButton>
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
  /** Contexte au-dessus de la question, en `--fg-2` : « Accord demandé ». */
  context?: string;
  /** La question, 120 caractères au plus. */
  question: string;
  /**
   * Texte préparé sous la question (D-695) : une réponse à dire, un extrait, 300 caractères au plus. Va à la ligne,
   * jamais coupé. Se combine avec `items` ou `choices`, mais sert d'ordinaire seul, avec les actions.
   */
  body?: string;
  /** Petite étiquette au-dessus du texte préparé, en `--fg-2` : « Réponse préparée ». Sans `body`, ignorée. */
  bodyLabel?: string;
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
  /** Indice à gauche des actions : « ou dites « envoie » ». Sans lui, rien (D-707). */
  voiceHint?: string;
  /** Questions en attente derrière celle-ci : « +2 ». */
  pending?: number;
  /** Bouton « Fermer » de l'en-tête et Échap. */
  onClose?: () => void;
  /** Réponse impossible pour l'instant : éléments, choix et actions inactifs. */
  isDisabled?: boolean;
}

const COLS: Record<number, string> = { 1: "grid-cols-1", 3: "grid-cols-3" };

function FloatingCardView({
  name,
  avatarSrc,
  context,
  question,
  body,
  bodyLabel,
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
  const bodyId = useId();
  const list = items ?? [];
  const opts = choices ?? [];
  const buttons = actions && actions.length > 0 && <Actions actions={isDisabled ? actions.map((a) => ({ ...a, isDisabled: true })) : actions} onAction={onAction} />;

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
      className={cx(surface, "flex w-[var(--float-card-w)] shrink-0 flex-col gap-2.5 rounded-float p-3 text-md")}
    >
      {/* L'avatar dit qui parle ; la question est sur la même ligne (D-707). */}
      <header className="flex items-start gap-2.5">
        <Avatar name={name} size="sm" {...(avatarSrc ? { src: avatarSrc } : {})} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {context && <span className="text-sm leading-6 text-fg-2">{context}</span>}
          <p id={questionId} className={cx("m-0 leading-[1.4] font-semibold [overflow-wrap:anywhere]", !context && "pt-0.5")}>
            {question}
          </p>
        </div>
        <span className="flex h-6 shrink-0 items-center gap-1.5">
          <PendingCount n={pending} />
          {onClose && <IconButton icon={<X />} label={m.floatingClose} onPress={onClose} tooltipPlacement="top" />}
        </span>
      </header>
      {body && (
        <div
          role="group"
          aria-labelledby={bodyLabel ? bodyId : undefined}
          aria-label={bodyLabel ? undefined : m.floatingBody}
          className="flex flex-col gap-1 rounded-lg bg-surface-side px-2.5 py-2"
        >
          {bodyLabel && (
            <span id={bodyId} className="text-sm text-fg-2">
              {bodyLabel}
            </span>
          )}
          <p className="m-0 leading-[1.45] [overflow-wrap:anywhere]">{body}</p>
        </div>
      )}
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
                "flex cursor-default items-center gap-2.5 rounded-lg border border-solid border-transparent bg-surface-side px-2.5 py-2 text-start text-fg",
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
        <div role="group" aria-label={m.floatingChoices} className={cx("grid gap-1.5", COLS[opts.length] ?? "grid-cols-2")}>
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
      {(buttons || voiceHint) && (
        <footer className="flex flex-wrap items-center justify-end gap-1.5">
          {voiceHint && (
            <span className="me-auto flex items-center gap-1.5 text-sm text-fg-2">
              <VoiceLevels still />
              {voiceHint}
            </span>
          )}
          {buttons}
        </footer>
      )}
    </section>
  );
}

/** Pastille flottante : écoute, saisie, réflexion, fait, demande, activité (D-684, D-690). Spec : FloatingPill.spec.md. */
export const FloatingPill: MemoExoticComponent<(props: FloatingPillProps) => ReactNode> = memo(FloatingPillView);
/** Pastille du haut : les agents et les activités que le bas ne montre pas (D-707). Spec : FloatingPill.spec.md. */
export const FloatingAgents: MemoExoticComponent<(props: FloatingAgentsProps) => ReactNode> = memo(FloatingAgentsView);
/** Carte de question flottante : question, éléments numérotés ou choix courts, actions (D-685). Spec : FloatingPill.spec.md. */
export const FloatingCard: MemoExoticComponent<(props: FloatingCardProps) => ReactNode> = memo(FloatingCardView);

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
FloatingPill.displayName = "FloatingPill";
FloatingCard.displayName = "FloatingCard";
ActivitySign.displayName = "ActivitySign";
ActivityContent.displayName = "ActivityContent";
FloatingAgents.displayName = "FloatingAgents";
AgentChip.displayName = "AgentChip";
PendingCount.displayName = "PendingCount";
VoiceLevels.displayName = "VoiceLevels";
Transcript.displayName = "Transcript";
UndoButton.displayName = "UndoButton";
Actions.displayName = "Actions";
TypingField.displayName = "TypingField";
