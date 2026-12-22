/*
 * Pastille et carte flottantes : un assistant qui parle à l'utilisateur hors de la fenêtre de l'app, dans une fenêtre
 * transparente sans bordure posée au bas de l'écran. Spec : FloatingPill.spec.md. Décisions : D-683 à D-689.
 * - Surface sombre dans les deux modes (D-683) : `data-socle-scheme="dark"` applique les tokens du mode sombre au
 *   contenu ; Button, Badge et Avatar y restent ceux du socle.
 * - FloatingPill (D-684) : capsule d'une ligne, cinq états (écoute, saisie, réflexion, fait, demande).
 * - Conversation à la voix (D-694) : état `speaking` (l'assistant parle, flux de sa voix à l'accent) et actions
 *   facultatives pendant l'écoute et la réflexion (« Terminer »).
 * - Finesse (D-716) : la barre fait 40 px de haut et 280 px de large au repos ; un texte à lire, 560 px au plus. Rien ne
 *   se comprime à la largeur de la fenêtre (D-701).
 * - Prise à la souris (D-709) : la surface montre la main ; l'app déplace la fenêtre.
 * - FloatingCard (D-685) : la carte de question, qui grandit vers le haut depuis le bas de la fenêtre.
 * - Activités en arrière-plan (D-690, D-707) : état `activity`, une activité sur deux lignes courtes, avec ses actions.
 * - FloatingAgents (D-707, D-709) : l'étage du haut, un avatar par agent, un anneau qui tourne quand il travaille.
 * - FloatingTasks (D-709) : les tâches en cours d'un agent, au clic sur son avatar.
 */
import {
  type CSSProperties,
  type KeyboardEvent,
  type MemoExoticComponent,
  type ReactNode,
  type Ref,
  memo,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { ListBox, ListBoxItem } from "react-aria-components/ListBox";
import { ArrowRight, BookOpen, Check, Clock, ExternalArrow, FileText, Mic, Pencil, Search, VolumeX, X } from "../../icons";
import { buttonReset, cx, focusRing, insetFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Avatar } from "../Avatar/Avatar";
import type { Hue } from "../../lib/hue";
import { Badge, type StatusTone } from "../Badge/Badge";
import { Button } from "../Button/Button";

/** Une action de la pastille ou de la carte : un bouton à texte. */
export interface FloatingAction {
  id: string;
  /** Libellé visible, 20 caractères au plus (D-685) : jamais coupé. */
  label: string;
  /** L'action attendue : bouton principal ; avec une icône, un fond rond (D-716). Une seule par rangée. */
  isPrimary?: boolean;
  isDisabled?: boolean;
  /** Icône à la place du texte (D-707) : bouton rond, `label` devient son nom et son info-bulle. */
  icon?: ReactNode;
}

/** Avatar de celui qui parle ou travaille : son icône, dans tous les états (D-709). Couleur fixe (D-713). */
export interface FloatingFace {
  icon?: ReactNode;
}

/** Ce que montre la pastille compacte (D-684). */
export type FloatingPillState = FloatingFace & FloatingPillContent;

/** Contenu d'un état. */
export type FloatingPillContent =
  | {
      kind: "idle";
      /** L'assistant attend : des points discrets. La phrase (« Je vous écoute dès que vous parlez ») est leur nom accessible et leur info-bulle (D-716). */
      message: string;
    }
  | {
      kind: "listening";
      /** Niveaux récents du micro, de 0 à 1, du plus ancien au plus récent (7 au plus servent). Sans niveaux : les barres ondulent. */
      levels?: readonly number[];
      /** Transcription en direct : elle va à la ligne ; au-delà de cinq lignes, la fin reste visible (D-709). */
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
      /** Ce que l'assistant dit : il va à la ligne, jamais coupé. */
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

/** Un élément de l'étage du haut (D-709) : un agent, ou une activité de l'assistant lui-même. */
export interface FloatingAgent {
  id: string;
  /** Nom de l'agent, ou libellé de l'activité, 40 caractères au plus : nom accessible et info-bulle. */
  name: string;
  /** Il travaille : un anneau (`--running`) tourne autour de l'avatar. */
  isWorking?: boolean;
  /** Il n'a pas pu faire son travail : un anneau rouge fixe (D-717). `isWorking` passe devant : il réessaie. */
  isFailed?: boolean;
  avatarSrc?: string;
  /** Icône à la place des initiales, comme `Avatar` : le métier de l'agent. */
  icon?: ReactNode;
  /** Logo de marque, comme `Avatar` (D-722) : dans ses couleurs, sur un disque clair. Passe devant `icon`. */
  logo?: string;
  /**
   * Couleur de l'agent (D-722) : son icône en blanc sur cette teinte, pleine. Sans elle, la couleur de
   * la pastille (D-714). Sans effet sur un logo.
   */
  hue?: Hue;
  /** Signe d'activité à la place de l'avatar : une activité de l'assistant lui-même. */
  sign?: Exclude<FloatingActivityKind, "working">;
  /** Niveaux du son, avec `sign="listening"`. */
  levels?: readonly number[];
}

export interface FloatingAgentsProps {
  /** Du plus important au moins important. Vide : rien ne s'affiche. */
  agents: readonly FloatingAgent[];
  /** Clic sur un élément : l'app montre ses tâches (`FloatingTasks`) ou son activité. Sans elle, rien ne se clique. */
  onSelect?: (id: string) => void;
  /** Élément dont les tâches sont montrées. */
  selectedId?: string | null;
}

/** Une tâche en cours d'un agent (D-709). */
export interface FloatingTask {
  id: string;
  /** Ce qu'il fait : « Lire les 10 derniers mails ». Va à la ligne. */
  title: string;
  /** Où il en est : « Mail 6 sur 10 ». */
  detail?: string;
  /** Pas encore commencée : « En attente » à la place de « En cours ». */
  isWaiting?: boolean;
  /** Actions au survol et au focus de la ligne, 2 au plus, avec icône : « Arrêter » (D-713). */
  actions?: readonly FloatingAction[];
}

export interface FloatingTasksProps {
  /** Nom de l'agent. */
  name: string;
  /** Vide : « Aucune tâche en cours ». */
  tasks: readonly FloatingTask[];
  /** « Ouvrir » dans l'en-tête : la conversation de l'agent. */
  onOpen?: () => void;
  /** Clic sur l'action d'une tâche. */
  onAction?: (taskId: string, actionId: string) => void;
  /** Échap. Un second clic sur l'avatar de l'agent ferme aussi : l'app le tient (D-713). */
  onClose?: () => void;
}

/** Une réponse courte au-dessus de la barre, ou ce que l'utilisateur est en train de dire (D-716). */
/** Destinataire d'une demande (D-724). */
export interface FloatingTarget {
  /** Nom de l'agent, 24 caractères au plus ; plus long, il se coupe. */
  name: string;
}

export interface FloatingAnswerProps {
  /** Nom accessible : « Réponse d'Alfred ». */
  name: string;
  /** Va à la ligne, jamais coupé. */
  message: string;
  /** Les mots de l'utilisateur, en direct : cinq lignes au plus, la fin reste visible ; largeur fixe. */
  isLive?: boolean;
  /** À qui l'assistant a confié la demande : « → Mails », en petit au bout de la première ligne (D-724). */
  target?: FloatingTarget;
  /** C'est fait : une coche. */
  isDone?: boolean;
  undo?: FloatingUndo;
  /** 3 au plus, d'ordinaire à icône : « Ouvrir », « Fermer ». */
  actions?: readonly FloatingAction[];
  pending?: number;
  onAction?: (id: string) => void;
  /** Échap, quand le focus est dans la réponse. */
  onDismiss?: () => void;
}

export interface FloatingPillProps {
  /** Nom de l'agent ou de l'app : nom accessible de la pastille et initiales de l'avatar. */
  name: string;
  /** Image de l'avatar, 30 px. */
  avatarSrc?: string;
  state: FloatingPillState;
  /** L'assistant travaille : un anneau tourne autour de son avatar. Défaut : pendant `thinking` et une activité `working` (D-713). */
  isWorking?: boolean;
  /**
   * Ce que l'assistant fait en arrière-plan (D-714) : la barre se prolonge à droite, avec le genre, le libellé, la
   * précision ou la durée, et ses actions. Pendant un échange, le libellé laisse la place : il reste en info-bulle.
   */
  background?: FloatingActivity;
  onBackgroundAction?: (id: string) => void;
  /** Clic sur l'avatar : l'app montre les tâches de l'assistant (`FloatingTasks`). Sans elle, il ne se clique pas. */
  onFace?: () => void;
  /** Les tâches de l'assistant sont montrées. */
  isFaceSelected?: boolean;
  /** Questions en attente derrière celle-ci : « +2 » à droite, dans la ligne. */
  pending?: number;
  /**
   * La voix de l'assistant est coupée, et pourquoi (D-723) : « Je me tais : du son sort des haut-parleurs ». Un
   * haut-parleur barré à droite de la barre ; la phrase dans une bulle au-dessus, au survol, au focus ou au clic.
   * Sans elle, rien.
   */
  muted?: string;
  /** Clic sur une action : états `ask` et `activity`, ou actions de `listening`, `thinking` et `speaking` (D-694). */
  onAction?: (id: string) => void;
  /** Échap, quand le focus est dans la pastille. */
  onDismiss?: () => void;
}

/** Surface commune : foncée et teintée de l'accent dans les deux modes (D-683, D-714), fine et sans halo (D-716), entrée par le bas (D-014), la main au survol (D-709). */
const surface =
  "socle-float socle-box socle-toast-in relative isolate shrink-0 cursor-grab select-none border-(length:--float-line-w) border-solid border-(--float-line) bg-float-bg font-sans text-fg forced-colors:border-[CanvasText] forced-colors:bg-[Canvas]";

/** Une ligne de 40 px, aussi large que son contenu, entre `--float-bar-w` et `--float-w` (D-716). */
const line = "w-max min-h-10 min-w-[var(--float-bar-w)] max-w-[var(--float-w)] rounded-float";
/** Un texte à lire : la largeur entière, pour que rien ne bouge pendant qu'il s'écrit. */
const sheet = "w-[var(--float-w)] rounded-[16px]";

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

/** Anneau autour d'un avatar : son propriétaire travaille. Le seul signe de travail de la pastille (D-713). */
function Ring() {
  return (
    <span
      aria-hidden="true"
      className="socle-float-ring pointer-events-none absolute -inset-1 rounded-full border-2 border-solid border-(--float-ring-track) border-e-(--float-ring) border-t-(--float-ring) forced-colors:border-t-[Highlight]"
    />
  );
}

/** Anneau fixe : l'agent n'a pas pu faire son travail (D-717). */
function FailedRing() {
  return (
    <span
      aria-hidden="true"
      className="socle-float-failed pointer-events-none absolute -inset-1 rounded-full border-2 border-solid border-(--danger) forced-colors:border-dashed forced-colors:border-[CanvasText]"
    />
  );
}

/** Avatar : l'accent pour l'assistant, une teinte de l'accent pour un agent (D-714). */
function Face({ name, avatarSrc, icon, logo, hue, isAgent = false }: { name: string; avatarSrc?: string | undefined; icon?: ReactNode; logo?: string | undefined; hue?: Hue | undefined; isAgent?: boolean }) {
  return (
    <span data-agent={isAgent || undefined} data-hue={(isAgent && hue) || undefined} className="socle-float-face inline-flex shrink-0">
      <Avatar name={name} {...(avatarSrc ? { src: avatarSrc } : {})} {...(icon ? { icon } : {})} {...(logo ? { logo } : {})} {...(hue ? { hue } : {})} />
    </span>
  );
}

const BARS = 9;

/** Flux de la voix (D-689) : barres qui suivent les niveaux donnés, ou qui ondulent sans niveaux. */
function VoiceLevels({ levels, still = false, speaking = false, rest = false }: { levels?: readonly number[] | undefined; still?: boolean; speaking?: boolean; rest?: boolean }) {
  const m = useMessages();
  const recent = levels ? levels.slice(-BARS) : null;
  const isMute = still || rest;
  const color = still ? "bg-fg-2" : rest ? "bg-fg-3" : "bg-accent forced-colors:bg-[CanvasText]";
  return (
    <span role={isMute ? undefined : "img"} aria-label={isMute ? undefined : speaking ? m.floatingSpeaking : m.floatingListening} aria-hidden={isMute || undefined} className="flex h-[18px] shrink-0 items-center gap-[3px]">
      {Array.from({ length: still ? 3 : BARS }, (_, i) => {
        const level = still ? [0.15, 0.4, 0.1][i] : recent ? (recent[i - (BARS - recent.length)] ?? 0) : 0;
        const style = { "--socle-level": Math.min(1, Math.max(0, level ?? 0)).toFixed(2), animationDelay: `${(i * 0.13) % 0.4}s` } as CSSProperties;
        return (
          <i
            // biome-ignore lint/suspicious/noArrayIndexKey: barres fixes, sans identité propre.
            key={i}
            data-idle={!isMute && !recent ? "" : undefined}
            style={style}
            className={cx("socle-voice-bar block w-[3px] rounded-full", color)}
          />
        );
      })}
    </span>
  );
}

/** Texte d'un état : il va à la ligne à côté des boutons, qui restent sur sa droite (D-716). */
const stateText = "min-w-0 flex-1 py-[2px] leading-[1.4] [overflow-wrap:anywhere]";

/** Transcription : elle va à la ligne ; au-delà de cinq lignes, la fin reste visible et le début s'efface (D-709). */
function Transcript({ text, placeholder }: { text?: string | undefined; placeholder?: string | undefined }) {
  const box = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // Le texte déborde vers le haut (justify-end) : scrollHeight ne le compte pas, on compare la hauteur du texte.
    const check = () => setOverflow(((el.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0) > el.clientHeight + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return (
    <span className={stateText}>
      <span ref={box} aria-live="polite" data-overflow={overflow || undefined} className={cx("flex max-h-[7em] flex-col justify-end overflow-hidden", overflow && "socle-transcript")}>
        <span className={cx("shrink-0", text ? "text-fg" : "text-fg-2")}>{text || placeholder}</span>
      </span>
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
              className={cx("socle-btn grid size-6 cursor-default place-items-center rounded-full", a.isPrimary ? "bg-(--float-btn) text-fg" : "text-fg-2 data-hovered:text-fg", "data-hovered:bg-(--float-btn-hover) data-pressed:bg-(--float-btn-hover) data-disabled:opacity-40 [&>svg]:size-[13px]", insetFocusRing)}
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
    <span className="ms-auto flex shrink-0 items-center gap-1.5">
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
      className="min-w-0 flex-1 cursor-text border-0 bg-transparent p-0 py-[2px] select-text font-sans text-md text-fg outline-none placeholder:text-fg-3"
    />
  );
}

/** Le travail n'a pas de signe à lui : l'anneau autour de l'avatar le dit (D-713). */
const KIND_ICONS = { reading: BookOpen, writing: Pencil, searching: Search, waiting: Clock } as const;

/** Signe d'une activité (D-690) : flux du son pour l'écoute, icône qui bat pour lire, écrire, chercher, attendre. */
function ActivitySign({ activity }: { activity: FloatingActivity }) {
  if (activity.kind === "listening") return <VoiceLevels levels={activity.levels} />;
  if (activity.kind === "working") return null;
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
      <span role="status" className="flex min-w-0 flex-1 flex-col leading-[1.4]">
        <span className="font-semibold [overflow-wrap:anywhere]">{activity.label}</span>
        {second && <span className="text-[length:var(--float-fs-2)] text-fg-2 [overflow-wrap:anywhere]">{second}</span>}
      </span>
      {activity.actions && activity.actions.length > 0 && (
        <span className="ms-auto flex shrink-0 items-center gap-1.5">
          <Actions actions={activity.actions.slice(0, 2)} onAction={onAction} />
        </span>
      )}
    </>
  );
}

/** « 12 min », « 1 h 05 » : pareil dans toutes les langues. */
const shortTime = (minutes: number) => (minutes < 60 ? `${Math.max(1, minutes)} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`);

/** Ce que l'assistant fait en arrière-plan, au bout de la barre (D-714), sur une ligne (D-716) : genre, libellé, où il en est. */
function Background({ activity, isShort, onAction }: { activity: FloatingActivity; isShort: boolean; onAction?: ((id: string) => void) | undefined }) {
  const minutes = useMinutesSince(activity.startedAt);
  const elapsed = minutes === null ? undefined : shortTime(minutes);
  const progress = activity.progress === undefined ? undefined : `${percent(activity.progress)} %`;
  const second = isShort || activity.kind === "listening" ? (elapsed ?? progress) : (activity.detail ?? progress ?? elapsed);
  const Icon = activity.kind === "listening" ? Mic : activity.kind === "working" ? FileText : KIND_ICONS[activity.kind];
  return (
    <div role="group" aria-label={activity.label} title={activity.label} className="flex min-w-0 items-center gap-2 self-center border-0 border-s border-solid border-(--float-line) ps-2.5">
      <Icon size={14} aria-hidden="true" className="shrink-0 text-accent" />
      <span className="min-w-0 leading-[1.4] [overflow-wrap:anywhere]">
        {!isShort && activity.label}
        {second && <span className={cx("text-[length:var(--float-fs-2)] text-fg-2", !isShort && "ms-1.5")}>{second}</span>}
      </span>
      {activity.actions && <Actions actions={activity.actions.slice(0, 2)} onAction={onAction} />}
    </div>
  );
}

/** Contenu de l'état, à droite de l'avatar : le texte prend la place, les actions passent dessous s'il en manque. */
function PillContent({ state, onAction }: { state: FloatingPillContent; onAction?: ((id: string) => void) | undefined }) {
  const m = useMessages();
  switch (state.kind) {
    case "idle":
      return (
        <span role="status" aria-label={state.message} title={state.message} className="flex flex-1 justify-center">
          <VoiceLevels rest />
        </span>
      );
    case "listening":
      if (!state.transcript && !state.placeholder)
        return (
          <>
            <span className="flex flex-1 justify-center">
              <VoiceLevels levels={state.levels} />
            </span>
            <PillActions actions={state.actions} onAction={onAction} />
          </>
        );
      return (
        <>
          <Transcript text={state.transcript} placeholder={state.placeholder} />
          <VoiceLevels levels={state.levels} />
          {state.shortcut && (
            <kbd className="shrink-0 rounded-sm border border-solid border-line px-1.5 font-sans text-xs leading-[18px] whitespace-nowrap text-fg-2">{state.shortcut}</kbd>
          )}
          <PillActions actions={state.actions} onAction={onAction} />
        </>
      );
    case "typing":
      return <TypingField state={state} />;
    case "thinking":
      return (
        <>
          <span role="status" className="flex min-w-0 flex-1 items-center gap-2 text-fg-2">
            <span className={stateText}>{state.label ?? m.floatingThinking}</span>
          </span>
          <PillActions actions={state.actions} onAction={onAction} />
        </>
      );
    case "speaking":
      if (!state.message)
        return (
          <>
            <span className="flex flex-1 justify-center">
              <VoiceLevels levels={state.levels} speaking />
            </span>
            <PillActions actions={state.actions} onAction={onAction} />
          </>
        );
      return (
        <>
          <span role="status" className={stateText}>
            {state.message}
          </span>
          <VoiceLevels levels={state.levels} speaking />
          <PillActions actions={state.actions} onAction={onAction} />
        </>
      );
    case "done":
      return (
        <>
          <span role="status" className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="min-w-0 py-[2px] leading-[1.4] [overflow-wrap:anywhere]">{state.message}</span>
            <Check size={16} className="shrink-0 text-success" />
          </span>
          {state.undo && <UndoButton undo={state.undo} />}
        </>
      );
    case "ask":
      return (
        <>
          <span role="status" className={stateText}>
            {state.message}
          </span>
          {state.hint && <span className="shrink-0 text-[length:var(--float-fs-2)] text-fg-2">{state.hint}</span>}
          {state.actions.length > 0 && (
            <span className="ms-auto flex shrink-0 items-center gap-1.5">
              <Actions actions={state.actions} onAction={onAction} />
            </span>
          )}
        </>
      );
    case "activity":
      return <ActivityContent activity={state.activity} onAction={onAction} />;
  }
}

/** Bulle de la voix coupée : la surface de la pastille, en petit, dans le flux pour que la fenêtre ajustée la garde (D-723). */
const MUTED_BUBBLE =
  "max-w-full rounded-md border border-solid border-(--float-line) bg-float-bg px-2 py-[3px] font-sans text-[length:var(--float-fs-2)] leading-[1.4] text-fg forced-colors:border-[CanvasText]";

/** Haut-parleur barré : la voix est coupée. La raison se lit au survol, au focus ou au clic (D-723). */
function MutedSign({ reason, onShow }: { reason: string; onShow: (part: "hover" | "focus" | "pin", on?: boolean) => void }) {
  return (
    <RACButton
      aria-label={reason}
      onHoverChange={(on) => onShow("hover", on)}
      onFocusChange={(on) => onShow("focus", on)}
      onPress={() => onShow("pin")}
      className={cx("socle-btn grid size-6 shrink-0 cursor-default place-items-center self-center rounded-full bg-(--float-btn) text-fg-2 data-hovered:text-fg data-pressed:bg-(--float-btn-hover) [&>svg]:size-[13px]", insetFocusRing)}
    >
      <VolumeX aria-hidden="true" />
    </RACButton>
  );
}

function FloatingPillView({ name, avatarSrc, state, isWorking, background, onBackgroundAction, onFace, isFaceSelected = false, pending = 0, muted, onAction, onDismiss }: FloatingPillProps) {
  const m = useMessages();
  // La bulle de la voix coupée : survol, focus, ou épinglée par un clic. Une nouvelle raison repart fermée.
  const [shown, setShown] = useState({ hover: false, focus: false, pin: false, reason: muted });
  if (shown.reason !== muted) setShown({ hover: false, focus: false, pin: false, reason: muted });
  const onShow = (part: "hover" | "focus" | "pin", on?: boolean) => setShown((was) => ({ ...was, [part]: part === "pin" ? !was.pin : on === true }));
  const isMutedShown = muted !== undefined && (shown.hover || shown.focus || shown.pin);
  const works = isWorking ?? (state.kind === "thinking" || (state.kind === "activity" && state.activity.kind === "working"));
  const isWave = state.kind === "idle" || (state.kind === "listening" && !state.transcript && !state.placeholder && !state.actions?.length) || (state.kind === "speaking" && !state.message && !state.actions?.length);
  const isBare = isWave && !background && pending <= 0 && muted === undefined;
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Escape" || !onDismiss) return;
    e.preventDefault();
    e.stopPropagation();
    onDismiss();
  };
  return (
    // Toujours la même pile autour de la barre : la voix qui se coupe ou revient ne remonte pas la barre (une saisie y
    // garde son focus). La bulle se pose au-dessus de la barre, sur son bord de fin ; dessous si la fenêtre grandit vers le bas.
    <div data-floating-bar="" className="flex w-fit shrink-0 flex-col items-end gap-1.5 in-data-[grows=down]:flex-col-reverse">
      {/* La bulle prend au plus la largeur de la barre, sans l'élargir : la barre ne bouge pas. */}
      {isMutedShown && (
        <span aria-hidden="true" className="flex justify-end self-stretch [contain:inline-size]">
          <span data-socle-scheme="dark" className={MUTED_BUBBLE}>
            {muted}
          </span>
        </span>
      )}
      <section
        aria-label={name}
        data-socle-scheme="dark"
        data-state={state.kind}
        data-working={works || undefined}
        onKeyDown={onKeyDown}
        className={cx(surface, line, state.kind === "typing" && "w-[var(--float-w)]", "flex gap-2.5 ps-(--float-pad) pe-2 py-[7px] text-md", state.kind === "activity" || state.kind === "idle" ? "items-center" : "items-start")}
      >
        {/* 28 px dans une ligne de 24 (D-727) : les marges gardent la barre à 40 px et le texte à sa place. */}
        <span className={cx("relative -my-0.5 -me-px flex shrink-0 rounded-full", isFaceSelected && "socle-agent-chosen")}>
          {onFace ? (
            <RACButton aria-label={m.floatingTasksOf(name)} aria-pressed={isFaceSelected} onPress={onFace} className={cx(buttonReset, "inline-flex cursor-default rounded-full data-hovered:brightness-110", focusRing)}>
              <Face name={name} avatarSrc={avatarSrc} icon={state.icon} />
            </RACButton>
          ) : (
            <Face name={name} avatarSrc={avatarSrc} icon={state.icon} />
          )}
          {works && <Ring />}
        </span>
        <div className="flex min-h-6 min-w-0 flex-1 items-center gap-x-2.5">
          <PillContent state={state} onAction={onAction} />
        </div>
        {background && <Background activity={background} isShort={state.kind !== "idle"} onAction={onBackgroundAction} />}
        <PendingCount n={pending} />
        {muted !== undefined && <MutedSign reason={muted} onShow={onShow} />}
        {/* Les points et le flux de la voix restent au milieu de la barre : la place de l'avatar, à droite. */}
        {isBare && <span aria-hidden="true" className="w-6 shrink-0" />}
      </section>
    </div>
  );
}

function FloatingAnswerView({ name, message, isLive = false, target, isDone = false, undo, actions = [], pending = 0, onAction, onDismiss }: FloatingAnswerProps) {
  return (
    <section
      aria-label={name}
      data-socle-scheme="dark"
      data-state={isLive ? "live" : isDone ? "done" : "answer"}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !onDismiss) return;
        e.preventDefault();
        e.stopPropagation();
        onDismiss();
      }}
      className={cx(surface, isLive ? cx(sheet, "min-h-10") : cx(line, "rounded-[16px]"), "flex items-start gap-2 py-[7px] ps-3 pe-2 text-md")}
    >
      {isLive ? (
        <Transcript text={message} />
      ) : (
        <span role="status" className={cx(stateText, "flex items-center gap-1.5")}>
          <span className="min-w-0">{message}</span>
          {isDone && <Check size={14} className="shrink-0 text-success" />}
        </span>
      )}
      {target && <TargetSign name={target.name} />}
      <PendingCount n={pending} />
      {undo && <UndoButton undo={undo} />}
      <Actions actions={actions.slice(0, 3)} onAction={onAction} />
    </section>
  );
}

/** « → Mails », calé sur la première ligne du message (D-724) ; annoncé « Confié à Mails », correction comprise. */
function TargetSign({ name }: { name: string }) {
  const m = useMessages();
  return (
    <span role="status" title={name} data-floating-target="" className="flex max-w-[40%] shrink-0 items-center gap-1 pt-[3px] pe-1 text-sm leading-[1.4] text-fg-2">
      <span className="sr-only">{m.floatingAnswerTarget(name)}</span>
      <ArrowRight size={12} className="shrink-0" />
      <span aria-hidden="true" className="min-w-0 truncate">
        {name}
      </span>
    </span>
  );
}

/**
 * Rangée d'un `FloatingDock`. Son départ est une bordure puis un retrait, comme dans la barre : le navigateur arrondit
 * les deux bordures pareil, les disques tombent sur le même pixel à 125 et 150 % (D-727). Largeur de la barre au
 * repos : un avatar garde sa place quand la barre s'allonge. Côté barre, aucun retrait : l'écart est celui du dock.
 */
const DOCKED = cx(
  "in-data-floating-dock:max-w-[var(--float-bar-w)] in-data-floating-dock:justify-start in-data-floating-dock:pe-0 in-data-floating-dock:pb-0",
  "in-data-floating-dock:border-0 in-data-floating-dock:border-s-(length:--float-line-w) in-data-floating-dock:border-solid in-data-floating-dock:border-transparent in-data-floating-dock:ps-(--float-pad)",
  "in-data-floating-dock:forced-colors:border-s-0 in-data-floating-dock:forced-colors:ps-[calc(var(--float-line-w)+var(--float-pad))]",
  "in-data-floating-dock:in-data-[grows=down]:pt-0 in-data-floating-dock:in-data-[grows=down]:pb-1",
);

/** Étage du haut (D-709, D-714) : un avatar par agent, posé sur le bureau sans barre ; un anneau tourne autour de celui qui travaille. */
function FloatingAgentsView({ agents, onSelect, selectedId }: FloatingAgentsProps) {
  const m = useMessages();
  if (agents.length === 0) return null;
  return (
    <section aria-label={m.floatingAgents} data-socle-scheme="dark" className="socle-float socle-float-agents w-fit max-w-[var(--float-w)] shrink-0 cursor-grab font-sans text-fg select-none in-data-floating-dock:w-0 in-data-floating-dock:min-w-full in-data-floating-dock:max-w-none">
      <ul className={cx("m-0 flex list-none flex-wrap items-center justify-center gap-2.5 px-1 py-1", DOCKED)}>
        {agents.map((agent) => (
          <li key={agent.id} className="flex">
            <AgentFace agent={agent} onSelect={onSelect} isSelected={agent.id === selectedId} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function AgentFace({ agent, onSelect, isSelected }: { agent: FloatingAgent; onSelect?: ((id: string) => void) | undefined; isSelected: boolean }) {
  const m = useMessages();
  const isFailed = agent.isFailed === true && !agent.isWorking;
  const name = agent.isWorking ? m.floatingAgentWorks(agent.name) : isFailed ? m.floatingAgentFailed(agent.name) : agent.name;
  const face = agent.sign ? (
    <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-(--float-face-agent) px-1.5">
      <ActivitySign activity={{ id: agent.id, kind: agent.sign, label: agent.name, ...(agent.levels ? { levels: agent.levels } : {}) }} />
    </span>
  ) : (
    <Face name={agent.name} avatarSrc={agent.avatarSrc} icon={agent.icon} logo={agent.logo} hue={agent.hue} isAgent />
  );
  const content = (
    <>
      <span aria-hidden="true" className={cx("flex", !agent.isWorking && !isFailed && !isSelected && "socle-float-rested")}>
        {face}
      </span>
      {agent.isWorking && !agent.sign && <Ring />}
      {isFailed && !agent.sign && <FailedRing />}
    </>
  );
  // L'agent choisi est inversé, clair sur sombre (styles.css) : l'anneau qui tourne dit autre chose.
  const layout = cx("relative inline-flex rounded-full", isSelected && "socle-agent-chosen forced-colors:outline-2 forced-colors:outline-solid");
  if (!onSelect)
    return (
      <span role="img" aria-label={name} title={agent.name} className={layout}>
        {content}
      </span>
    );
  return (
    <span title={agent.name} className="inline-flex">
      <RACButton aria-label={name} aria-pressed={isSelected} onPress={() => onSelect(agent.id)} className={cx(buttonReset, "cursor-default data-hovered:brightness-125", layout, focusRing)}>
        {content}
      </RACButton>
    </span>
  );
}

/** Une ligne de `FloatingTasks` (D-713) : l'état à gauche, ce que l'agent fait et où il en est à droite. */
function TaskRow({ task, onAction }: { task: FloatingTask; onAction?: ((taskId: string, actionId: string) => void) | undefined }) {
  const m = useMessages();
  return (
    <li className="socle-float-task relative flex items-start gap-2 border-0 border-t border-solid border-(--float-line-2) py-[5px] leading-[1.4] first:border-t-0">
      <span className="w-[62px] shrink-0 text-[length:var(--float-fs-2)] text-fg-2">{task.isWaiting ? m.floatingTaskWaiting : m.floatingTaskRunning}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="[overflow-wrap:anywhere]">{task.title}</span>
        {task.detail && <span className="text-[length:var(--float-fs-2)] text-fg-2 [overflow-wrap:anywhere]">{task.detail}</span>}
      </span>
      {task.actions && task.actions.length > 0 && (
        <span className="socle-float-task-actions absolute end-0 top-1 flex items-center gap-1.5">
          <Actions actions={task.actions.slice(0, 2)} onAction={(id) => onAction?.(task.id, id)} />
        </span>
      )}
    </li>
  );
}

/** Tâches en cours d'un agent (D-709, D-713) : au clic sur son avatar, au-dessus de l'étage des agents. */
function FloatingTasksView({ name, tasks, onOpen, onAction, onClose }: FloatingTasksProps) {
  const m = useMessages();
  return (
    <section
      aria-label={m.floatingTasksOf(name)}
      data-socle-scheme="dark"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !onClose) return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
      className={cx(surface, sheet, "py-2 ps-3 pe-2 text-md")}
    >
      <header className="mb-1 flex items-center gap-2.5">
        <span className="min-w-0 flex-1 leading-[1.4] font-semibold [overflow-wrap:anywhere]">{name}</span>
        {onOpen && <Actions actions={[{ id: "open", label: m.floatingOpenAgent(name), icon: <ExternalArrow /> }]} onAction={onOpen} />}
      </header>
      {tasks.length === 0 ? (
        <p className="m-0 text-[length:var(--float-fs-2)] leading-[1.4] text-fg-2">{m.floatingNoTask}</p>
      ) : (
        <ul className="socle-float-scroll m-0 flex max-h-[260px] list-none flex-col overflow-y-auto p-0">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} onAction={onAction} />
          ))}
        </ul>
      )}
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
  /** Icône à la place des initiales : le métier de l'agent qui parle (D-709). */
  icon?: ReactNode;
  /** `false` : sans avatar, la barre de l'assistant dit déjà qui parle (D-716). Défaut : `true`. */
  hasFace?: boolean;
  /** Contexte au-dessus de la question, en `--fg-2` : « Accord demandé ». */
  context?: string;
  /** La question, 120 caractères au plus. */
  question: string;
  /**
   * Texte préparé sous la question (D-695) : une réponse à dire, un extrait, 300 caractères au plus. Va à la ligne,
   * jamais coupé. Se combine avec `items` ou `choices`, mais sert d'ordinaire seul, avec les actions.
   */
  body?: string;
  /**
   * Réponse longue mise en forme (D-711) : `Markdown`, une liste, un tableau. Au-delà de 320 px, elle défile dans la
   * carte ; son texte se sélectionne. À la place de `body`.
   */
  content?: ReactNode;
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
  icon,
  hasFace = true,
  context,
  question,
  body,
  content,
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
  const enabled = (actions ?? []).map((a) => (isDisabled ? { ...a, isDisabled: true } : a));
  // Une action à icône va dans l'en-tête, à côté de « Fermer » ; une action à texte, sous le contenu (D-713).
  const icons = enabled.filter((a) => a.icon);
  const texts = enabled.filter((a) => !a.icon);
  const buttons = texts.length > 0 && <Actions actions={texts} onAction={onAction} />;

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
      className={cx(surface, sheet, "flex flex-col gap-2 py-2 ps-3 pe-2 text-md")}
    >
      {/* L'avatar dit qui parle ; la question est sur la même ligne (D-707). */}
      <header className="flex items-start gap-2.5">
        {hasFace && <Face name={name} avatarSrc={avatarSrc} icon={icon} />}
        <div className="flex min-h-6 min-w-0 flex-1 flex-col justify-center">
          {context && <span className="text-sm leading-[1.4] text-fg-2">{context}</span>}
          <p id={questionId} className="m-0 leading-[1.4] font-semibold [overflow-wrap:anywhere]">
            {question}
          </p>
        </div>
        <span className="flex h-6 shrink-0 items-center gap-1.5">
          <PendingCount n={pending} />
          <Actions actions={icons} onAction={onAction} />
          {onClose && <Actions actions={[{ id: "close", label: m.floatingClose, icon: <X /> }]} onAction={onClose} />}
        </span>
      </header>
      {body && (
        <div
          role="group"
          aria-labelledby={bodyLabel ? bodyId : undefined}
          aria-label={bodyLabel ? undefined : m.floatingBody}
          className={cx("-mt-1 flex flex-col gap-1 pe-1", hasFace && "ps-[34px]")}
        >
          {bodyLabel && (
            <span id={bodyId} className="text-[length:var(--float-fs-2)] text-fg-2">
              {bodyLabel}
            </span>
          )}
          <p className="m-0 leading-[1.4] [overflow-wrap:anywhere]">{body}</p>
        </div>
      )}
      {content && (
        <div
          role="group"
          aria-label={m.floatingBody}
          // Le défilement se fait aussi au clavier.
          tabIndex={0}
          className={cx("socle-float-scroll -mt-1", hasFace && "ms-[34px]", "max-h-[320px] cursor-text overflow-y-auto rounded-sm select-text [overflow-wrap:anywhere]", insetFocusRing)}
        >
          {content}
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
                "flex cursor-default items-center gap-2.5 rounded-lg border border-solid border-transparent bg-(--float-item) px-2.5 py-2 text-start text-fg",
                "data-hovered:bg-(--float-btn) data-selected:border-accent data-selected:shadow-[inset_0_0_0_1px_var(--accent)] data-disabled:opacity-40",
                "forced-colors:data-selected:border-[Highlight]",
                insetFocusRing,
              )}
            >
              <kbd aria-hidden="true" className={cx("grid size-5 shrink-0 place-items-center rounded-md bg-field font-sans text-xs font-semibold text-fg", index >= 9 && "invisible")}>
                {index + 1}
              </kbd>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold [overflow-wrap:anywhere]">{item.title}</span>
                {item.detail && <span className="text-[length:var(--float-fs-2)] text-fg-2 [overflow-wrap:anywhere]">{item.detail}</span>}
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
                "socle-btn flex cursor-default flex-col items-center justify-center gap-0.5 rounded-[10px] bg-(--float-item) p-2 text-center text-md text-fg",
                "data-hovered:bg-(--float-btn) data-pressed:bg-selected data-disabled:opacity-40",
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
            <span className="me-auto flex items-center gap-1.5 text-[length:var(--float-fs-2)] text-fg-2">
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

export interface FloatingWindowProps {
  /**
   * Sens où la fenêtre grandit (D-713). `up` : la barre où l'on parle est en bas et ne bouge pas, le reste s'empile
   * au-dessus. `down`, pour une pastille posée en haut de l'écran : la même pile, renversée.
   */
  grows?: "up" | "down";
  /** Côté où les surfaces s'alignent : la barre posée près d'un bord n'en bouge pas quand une réponse s'ouvre (D-716). Défaut : `center`. */
  align?: "start" | "center" | "end";
  /** Largeur d'un texte à lire, en pixels : l'app la choisit d'après l'écran, la moitié en pratique. Défaut : 400. */
  width?: number;
  /** De la surface la plus éloignée à la barre où l'on parle, en dernier : réponse, tâches, agents, barre. */
  children?: ReactNode;
  /** La pile, marges comprises : l'app mesure sa hauteur pour ajuster la fenêtre. */
  rootRef?: Ref<HTMLDivElement>;
  "data-test"?: string;
}

const ALIGN = { start: "items-start", center: "items-center", end: "items-end" } as const;

/** Contenu d'une fenêtre flottante (D-713) : accroché au bord fixe, jamais de barre de défilement. */
function FloatingWindowView({ grows = "up", width, align = "center", children, rootRef, "data-test": dataTest }: FloatingWindowProps) {
  return (
    <div
      data-grows={grows}
      {...(width ? { style: { "--float-w": `${width}px` } as CSSProperties } : {})}
      className={cx("fixed inset-0 flex flex-col overflow-hidden", grows === "up" ? "justify-end" : "justify-start")}
    >
      <div ref={rootRef} data-test={dataTest} className={cx("flex shrink-0 gap-2 p-4", ALIGN[align], grows === "up" ? "flex-col" : "flex-col-reverse")}>
        {children}
      </div>
    </div>
  );
}

export interface FloatingDockProps {
  /** Les agents (`FloatingAgents`) puis la barre où l'on parle (`FloatingPill`), dans cet ordre. */
  children?: ReactNode;
}

/**
 * La barre et ses agents (D-721) : le premier avatar commence au bord gauche de l'avatar de l'assistant (D-725),
 * au-dessus de la barre (en dessous si la fenêtre grandit vers le bas), à 6 px d'elle : autant que du bord de la barre
 * au disque de l'assistant, et l'anneau ne la touche pas (D-727). La largeur est celle de la barre : la rangée d'avatars passe à la ligne sans l'élargir,
 * donc la barre ne bouge pas quand un agent arrive.
 */
function FloatingDockView({ children }: FloatingDockProps) {
  return (
    <div data-floating-dock="" className="flex w-fit max-w-full shrink-0 flex-col items-start gap-1.5 in-data-[grows=down]:flex-col-reverse">
      {children}
    </div>
  );
}

/** Fenêtre de la pastille : la barre où l'on parle garde sa place, les réponses s'empilent à côté (D-713). */
export const FloatingWindow: MemoExoticComponent<(props: FloatingWindowProps) => ReactNode> = memo(FloatingWindowView);
/** Pastille flottante : écoute, saisie, réflexion, fait, demande, activité (D-684, D-690). Spec : FloatingPill.spec.md. */
export const FloatingPill: MemoExoticComponent<(props: FloatingPillProps) => ReactNode> = memo(FloatingPillView);
/** Réponse courte, ou dictée en direct, au-dessus de la barre (D-716). Spec : FloatingPill.spec.md. */
export const FloatingAnswer: MemoExoticComponent<(props: FloatingAnswerProps) => ReactNode> = memo(FloatingAnswerView);
/** Étage du haut : un avatar par agent, l'anneau dit qu'il travaille (D-707, D-709). Spec : FloatingPill.spec.md. */
export const FloatingAgents: MemoExoticComponent<(props: FloatingAgentsProps) => ReactNode> = memo(FloatingAgentsView);
/** La barre et ses agents, alignés sur l'avatar de l'assistant (D-721, D-725). Spec : FloatingPill.spec.md. */
export const FloatingDock: MemoExoticComponent<(props: FloatingDockProps) => ReactNode> = memo(FloatingDockView);
/** Tâches en cours d'un agent, au clic sur son avatar (D-709). Spec : FloatingPill.spec.md. */
export const FloatingTasks: MemoExoticComponent<(props: FloatingTasksProps) => ReactNode> = memo(FloatingTasksView);
/** Carte de question flottante : question, éléments numérotés ou choix courts, actions (D-685). Spec : FloatingPill.spec.md. */
export const FloatingCard: MemoExoticComponent<(props: FloatingCardProps) => ReactNode> = memo(FloatingCardView);

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
FloatingPill.displayName = "FloatingPill";
FloatingCard.displayName = "FloatingCard";
FloatingAnswer.displayName = "FloatingAnswer";
FloatingWindow.displayName = "FloatingWindow";
ActivitySign.displayName = "ActivitySign";
ActivityContent.displayName = "ActivityContent";
FloatingAgents.displayName = "FloatingAgents";
FloatingDock.displayName = "FloatingDock";
Face.displayName = "Face";
Ring.displayName = "Ring";
Background.displayName = "Background";
MutedSign.displayName = "MutedSign";
AgentFace.displayName = "AgentFace";
FloatingTasks.displayName = "FloatingTasks";
TaskRow.displayName = "TaskRow";
PillContent.displayName = "PillContent";
PendingCount.displayName = "PendingCount";
VoiceLevels.displayName = "VoiceLevels";
Transcript.displayName = "Transcript";
UndoButton.displayName = "UndoButton";
Actions.displayName = "Actions";
TypingField.displayName = "TypingField";
