/*
 * Companion : l'assistant près de l'heure. Une icône du système, et autour d'elle, dans une fenêtre transparente, tout ce
 * qu'il dit, demande et montre. Spec : Companion.spec.md. Décisions : D-728 à D-733, D-861, D-865, D-872, D-878.
 * - La scène remplit la fenêtre ; l'app donne la place de l'icône (`place`). Rien ne se déplace à la main.
 * - Une seule forme, la pastille, se déroule à gauche de l'icône dans la barre ; sans place, elle se pose à côté.
 * - Six gestes communs : l'action en choisit un, elle n'apporte pas le sien.
 * - Au repos, la scène est vide : `onRest` le dit, l'app cache la fenêtre.
 * - Ce qui attend l'utilisateur s'empile à côté de la barre (`stack`, D-878), à part de `state`.
 * - Avec `place.home`, il vit dans la barre des tâches : son visage et son équipe restent là au repos (D-872).
 */
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type MemoExoticComponent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Maximize, MicOff, Square, X } from "../../icons";
import { markTone } from "../../lib/logoTone";
import { cx } from "../../lib/cx";
import type { Hue } from "../../lib/hue";
import { type SoundMeter, useMeterClock } from "../../lib/soundMeter";
import { useMessages } from "../../provider/SocleProvider";
import { LiveWave } from "../SoundWave/SoundWave";
import { Tooltip } from "../Tooltip/Tooltip";
import { VisuallyHidden } from "../VisuallyHidden/VisuallyHidden";
import { GESTURE_MS, playGesture } from "./gestures";
import { type CompanionSheet, Sheet } from "./sheets";
import { type CompanionStack, NAV, NAV_PAD, Stack, StackNav } from "./stack";
import { Tuxedo } from "./Tuxedo";

/** Les agents sur une ligne, ou en arcs autour de l'icône (D-898). */
export type CompanionAgentsLayout = "line" | "arc";

/** Où est l'icône de l'assistant dans la fenêtre, en px CSS. L'app la lit au système. */
export interface CompanionPlace {
  /** `inline` : le texte se déroule dans la barre du système. `outside` : au-dessus d'elle, ou dessous. */
  layout: "inline" | "outside";
  /** Bord de l'écran qui porte la barre : bas (Windows) ou haut (macOS). */
  side: "bottom" | "top";
  /** Centre de l'icône. */
  x: number;
  y: number;
  /** Distance du bord de la fenêtre au bord intérieur de la barre : 48 sous Windows, 0 sans barre. */
  bar: number;
  /** Place libre à gauche du centre de l'icône, dans la barre. */
  room: number;
  /** Largeur de la fenêtre. */
  width: number;
  /**
   * L'assistant vit dans la barre, à côté des applications (D-872) : `x` et `y` sont le centre de son visage, et `team`
   * reste en ligne à sa gauche, même au repos. `step` : distance d'axe en axe, 39 au large, 34 serré. Absent : une icône
   * du système le montre.
   */
  home?: { step: number };
}

/** Une partie de la phrase dite : de `from` à `to`, positions dans `text` comme `slice` (D-904). */
export interface CompanionMark {
  from: number;
  to: number;
  kind: "strong" | "em" | "code";
}

/** Une action de la pastille : un bouton avec une icône, dont `label` est le nom. */
export interface CompanionTool {
  id: string;
  label: string;
  /** L'info-bulle : une phrase courte qui dit ce que ça fait. Sans elle, le nom (D-891). */
  hint?: string;
  icon: ReactNode;
}

/** Une réponse, sous la bulle : un verbe. */
export interface CompanionAnswer {
  id: string;
  label: string;
  /** L'info-bulle : ce que la réponse fait, pas son nom. Sans elle, le libellé (D-891). */
  hint?: string;
  isPrimary?: boolean;
  isDisabled?: boolean;
}

/** Un élément ou un choix à prendre, sur sa ligne. */
export interface CompanionItem {
  id: string;
  title: string;
  detail?: string;
  /** État court, à droite : « En retard ». */
  status?: string;
  /** Numéro à dire : « le 2 ». */
  number?: number;
  /** Info-bulle d'un choix. Sans elle, le titre. */
  hint?: string;
  /** Un contenu à voir : son titre est un lien, `onSee` l'ouvre au centre (D-901). */
  isLink?: boolean;
}

/** Annulation d'une action déjà faite ; l'app tient le minuteur. */
export interface CompanionUndo {
  onUndo: () => void;
  /** Fin du délai, en millisecondes depuis l'époque. */
  expiresAt: number;
}

/** Un agent, et ce qu'il fait. */
export interface CompanionAgent {
  id: string;
  name: string;
  /** Suite de la phrase : « cherche le devis de Claire ». Sans travail ni échec, ne rien donner : le nom suffit (D-865). */
  doing?: string;
  isWorking?: boolean;
  /** Anneau rouge fixe : il n'a pas pu finir. */
  isFailed?: boolean;
  icon?: ReactNode;
  /** Logo de marque ou image, dans ses couleurs, sans fond. */
  logo?: string;
  hue?: Hue;
  /** Au survol de l'agent : « Arrêter ». Un seul. */
  tool?: CompanionTool;
}

/** Ce que montre l'assistant. Rien au repos : l'icône du système suffit. */
export type CompanionState =
  | { kind: "rest" }
  | {
      kind: "listening";
      /** Les mots de l'utilisateur, en direct. */
      text: string;
      placeholder?: string;
      /** Force de la voix, de 0 à 1 ; sans elle, les vagues respirent. */
      level?: number;
      tools?: readonly CompanionTool[];
    }
  | {
      kind: "typing";
      value: string;
      onChange: (value: string) => void;
      /** Entrée : le texte, sans espaces autour. Rien si le champ est vide. */
      onSubmit: (value: string) => void;
      placeholder?: string;
      label?: string;
    }
  | {
      kind: "saying";
      /** Change quand la phrase est nouvelle, même avec les mêmes mots. */
      id?: string;
      /** Une phrase courte, sans point. */
      text: string;
      /** Ce qui est en gras, en italique ou en code dans `text` (D-904). Le texte ne porte aucun signe. */
      marks?: readonly CompanionMark[];
      /** Celui qui le dit, en gras devant la phrase, si ce n'est pas l'assistant. */
      by?: string;
      /** L'icône tinte : c'est nouveau. */
      isNew?: boolean;
      /** Le geste à jouer avant la phrase : le oui de l'utilisateur, ou la confirmation du service. */
      gesture?: { id: string; sheet: CompanionSheet };
      undo?: CompanionUndo;
      tools?: readonly CompanionTool[];
      /** Clic sur la phrase. */
      onPress?: () => void;
    }
  | {
      kind: "asking";
      id: string;
      /** Ce qui se passe : « Claire attend votre accord. » */
      lead?: string;
      /** « J'envoie cette réponse ? » Absente : un contenu à lire. */
      question?: string;
      /** Contenu long, dans la bulle ; il défile. */
      content?: ReactNode;
      /** L'objet qui dépasse de la bulle. Il choisit le geste. */
      sheet?: CompanionSheet;
      /** L'icône « Voir en grand », dans le coin de la bulle : seule elle l'ouvre. L'objet ne se clique pas. */
      onOpenSheet?: () => void;
      items?: readonly CompanionItem[];
      onItem?: (id: string) => void;
      answers?: readonly CompanionAnswer[];
      onAnswer?: (id: string) => void;
      /** Bouton « Fermer » dans la bulle. */
      onClose?: () => void;
    }
  | {
      kind: "agents";
      agents: readonly CompanionAgent[];
      onAgent?: (id: string) => void;
      /** Double clic : l'app s'ouvre sur sa conversation. Le premier clic a déjà donné `onAgent` (D-878). */
      onAgentOpen?: (id: string) => void;
      onAgentTool?: (id: string, tool: string) => void;
    };

/** Son équipe, toujours en ligne à côté de lui quand il vit dans la barre (D-872). */
export interface CompanionTeam {
  agents: readonly CompanionAgent[];
  onAgent?: (id: string) => void;
  /** Double clic sur un agent (D-878). */
  onAgentOpen?: (id: string) => void;
  onAgentTool?: (id: string, tool: string) => void;
}

/** Un enregistrement en cours : un signe permanent, à part de `state` (D-861). */
export interface CompanionRecording {
  /** `opening` : le son s'ouvre. `muted` : le micro ne donne plus de son. */
  phase: "opening" | "on" | "muted";
  /** Le son en direct. Garder le même objet. */
  meter: SoundMeter;
  /** Ce qui s'enregistre : « Réunion : Chantier de la médiathèque ». Nom accessible. */
  label: string;
  onStop: () => void;
}

export interface CompanionArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CompanionProps {
  /** Nom de l'assistant : nom accessible. */
  name: string;
  place: CompanionPlace;
  state: CompanionState;
  /** Enregistrement en cours : arrêter, durée, petite onde. Il reste au repos, et `onRest` l'attend (D-861). */
  recording?: CompanionRecording;
  /** Visage de l'assistant, en une couleur. Défaut : `Tuxedo`. */
  face?: ReactNode;
  /** Il travaille : l'anneau tourne autour de son visage, quand la pastille est ouverte. */
  isWorking?: boolean;
  /** Ses agents, visibles au repos. Seulement avec `place.home`. */
  team?: CompanionTeam;
  /** Ce qui attend l'utilisateur, en cartes (D-878). À part de `state` : il peut parler pendant qu'elle est ouverte. */
  stack?: CompanionStack;
  /** Ce qui attend, en nombre, sur son visage : « 3 », puis « 9+ ». Seulement avec `place.home` : ailleurs, l'app le dessine sur l'icône. */
  count?: number;
  /** Clic sur son visage. */
  onFace?: () => void;
  /** Double clic sur son visage. Le premier clic a déjà donné `onFace` (D-878). */
  onFaceOpen?: () => void;
  /** Clic droit sur son visage : l'app ouvre son menu. */
  onFaceMenu?: () => void;
  onTool?: (id: string) => void;
  /** Échap. */
  onDismiss?: () => void;
  /** Zones où la souris agit, en px CSS. Ailleurs, l'app laisse passer les clics. */
  onAreas?: (areas: readonly CompanionArea[]) => void;
  /**
   * La souris est hors de ces zones, l'app le sait et laisse passer les clics : la page ne reçoit plus la souris, donc
   * pas son départ. L'étiquette d'un agent s'en va (D-865).
   */
  isPointerAway?: boolean;
  /**
   * Comment se rangent les agents (D-898), au choix de l'utilisateur, avec ou sans pile : `line`, sur une ligne, dans la
   * barre ou juste à côté ; `arc`, autour de l'icône, la pile après eux. Chez lui dans la barre : toujours une ligne.
   */
  agentsLayout?: CompanionAgentsLayout;
  /** La scène est vide : la dernière animation est finie. */
  onRest?: () => void;
  /** Rend l'état final, sans animation : captures et impressions. */
  isStill?: boolean;
}

/** Largeur au plus d'une phrase dans la pastille. */
const MAX_W = 420;
/** Largeur au moins d'un champ ou d'une dictée, dans la barre et hors d'elle. */
const FIELD_W = { inline: 320, outside: 420 } as const;
/** Marge au bord de l'écran. */
const EDGE = 12;
const LEAVE_MS = { inline: 600, outside: 520 } as const;
/**
 * La pile : sa largeur, et l'air entre elle et la barre. `line` : la place d'une ligne entre les deux, quand le compte, les
 * agents ou la phrase n'entrent pas dans la barre. `strip` : la hauteur du compte seul.
 */
const STACK = { width: 380, wide: 440, gap: 10, strip: 36, line: 52 } as const;
/** « C'est noté », puis la sortie de la dernière carte : la scène attend. */
const STACK_LEAVE_MS = 900;
/** Deux clics plus proches que cela sont un double clic. */
const DOUBLE_MS = 400;
/** L'étiquette d'un agent survit à ce court passage : vers son voisin, ou vers « Arrêter » (D-865). */
const CAPTION_LEAVE_MS = 200;

interface Metrics {
  /** Hauteur de la pastille sur une ligne. */
  h: number;
  /** Coin de la pastille : le coin d'un avatar, plus la marge autour de lui. */
  round: number;
  /** Visage de l'assistant. */
  face: number;
  font: number;
  start: number;
  end: number;
  agent: number;
  max: number;
  min: number;
}

function metricsOf({ layout, side, room }: CompanionPlace): Metrics {
  const top = side === "top";
  if (layout === "outside") return { h: 44, round: 12, face: 0, font: 16, start: 20, end: 20, agent: 38, max: MAX_W, min: FIELD_W.outside };
  return {
    h: top ? 26 : 36,
    round: top ? 9 : 12,
    face: top ? 18 : 26,
    font: top ? 13 : 14,
    start: top ? 12 : 15,
    end: 10,
    agent: top ? 18 : 26,
    max: Math.min(room, MAX_W),
    min: Math.min(room, FIELD_W.inline),
  };
}

/** Hauteur du signe d'enregistrement hors de la barre, et l'air au-dessus de lui. */
const SIGN = { h: 36, gap: 8 } as const;
/** Place qu'il faut dans la barre pour montrer aussi son onde. */
const SIGN_ROOM = { bottom: 172, top: 146 } as const;

/** Place qu'il faut à gauche de l'équipe pour poser le signe dans la barre, et l'air entre eux. */
const HOME_SIGN = { room: 96, gap: 8 } as const;

/** Un bord posé sur un pixel de l'écran, même à 125 et 150 %. */
const snap = (value: number) => {
  const ratio = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  return Math.round(value * ratio) / ratio;
};

const prefersStill = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Le premier clic agit tout de suite, sans attendre un second. Le second, au même endroit, dit « ouvre ». */
function useDoublePress(onPress: ((id: string) => void) | undefined, onOpen: ((id: string) => void) | undefined) {
  const last = useRef({ id: "", at: 0 });
  return useCallback(
    (id: string, isMouse: boolean) => {
      const now = Date.now();
      const isSecond = isMouse && last.current.id === id && now - last.current.at < DOUBLE_MS;
      last.current = isSecond ? { id: "", at: 0 } : { id, at: now };
      if (isSecond && onOpen) onOpen(id);
      else onPress?.(id);
    },
    [onPress, onOpen],
  );
}

/** Un mot de la phrase, découpé là où une marque commence ou finit. `at` : sa place dans `text`. */
function markedWord(word: string, at: number, marks: readonly CompanionMark[]): ReactNode {
  const cuts = [0, word.length, ...marks.flatMap(({ from, to }) => [from - at, to - at]).filter((cut) => cut > 0 && cut < word.length)].sort((a, b) => a - b);
  return cuts.slice(1).map((end, i) => {
    const start = cuts[i] as number;
    if (start === end) return null;
    const kinds = marks.filter(({ from, to }) => from <= at + start && to >= at + end).map(({ kind }) => kind);
    const part = word.slice(start, end);
    if (kinds.length === 0) return part;
    return (
      <span key={start} className={cx(kinds.includes("strong") && "socle-cp-strong", kinds.includes("em") && "socle-cp-em", kinds.includes("code") && "socle-cp-mono")}>
        {part}
      </span>
    );
  });
}

/** Les mots arrivent l'un après l'autre. Un lecteur d'écran lit la phrase d'un coup. */
function Words({ text, by, marks }: { text: string; by?: string | undefined; marks?: readonly CompanionMark[] | undefined }) {
  const names = by ? by.split(" ") : [];
  const words: { word: string; at: number }[] = [];
  for (const word of text.split(" ")) {
    const last = words.at(-1);
    words.push({ word, at: last ? last.at + last.word.length + 1 : 0 });
  }
  const count = names.length + words.length;
  const shown = [
    ...names.map((name) => <span key={name} className="socle-cp-strong">{name}</span>),
    ...words.map(({ word, at: start }) => (marks?.length ? markedWord(word, start, marks) : word)),
  ];
  return (
    <>
      <VisuallyHidden>{by ? `${by} ${text}` : text}</VisuallyHidden>
      <span aria-hidden="true">
        {shown.map((word, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: mots d'une phrase, sans identité propre.
            key={i}
            className="socle-cp-word"
            style={{ animationDelay: `${(0.12 + Math.min(i, 12) * 0.07).toFixed(2)}s` }}
          >
            {word}
            {i < count - 1 ? " " : null}
          </span>
        ))}
      </span>
    </>
  );
}

const wave = (y: number, a: number) =>
  `M0 ${y}C50 ${y - a} 50 ${y - a} 100 ${y}${Array.from({ length: 7 }, (_, i) => `S${150 + i * 100} ${i % 2 ? y - a : y + a} ${200 + i * 100} ${y}`).join("")}V40H0Z`;
const WAVES = [wave(24, 9), wave(27, 7)];

function Waves({ level }: { level?: number | undefined }) {
  const style = level === undefined ? undefined : ({ "--cp-level": (0.5 + Math.min(1, Math.max(0, level)) * 0.9).toFixed(2) } as CSSProperties);
  return (
    <span aria-hidden="true" className="socle-cp-waves" style={style}>
      {WAVES.map((d) => (
        <svg key={d} viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true">
          <path d={d} />
        </svg>
      ))}
    </span>
  );
}

const secondsLeft = (expiresAt: number) => Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));

function Undo({ undo }: { undo: CompanionUndo }) {
  const m = useMessages();
  const [left, setLeft] = useState(() => secondsLeft(undo.expiresAt));
  useEffect(() => {
    const id = window.setInterval(() => setLeft(secondsLeft(undo.expiresAt)), 250);
    return () => window.clearInterval(id);
  }, [undo.expiresAt]);
  if (left <= 0) return null;
  return (
    <RACButton className="socle-cp-link" aria-label={m.floatingUndo} onPress={undo.onUndo}>
      {m.floatingUndoCountdown(m.floatingUndo, left)}
    </RACButton>
  );
}

function Tools({ tools, onTool, undo }: { tools?: readonly CompanionTool[] | undefined; onTool?: ((id: string) => void) | undefined; undo?: CompanionUndo | undefined }) {
  if (!tools?.length && !undo) return null;
  return (
    <span className="socle-cp-tools">
      {undo && <Undo undo={undo} />}
      {tools?.map((tool) => (
        <ToolButton key={tool.id} tool={tool} onPress={() => onTool?.(tool.id)} />
      ))}
    </span>
  );
}

function ToolButton({ tool, onPress }: { tool: CompanionTool; onPress: () => void }) {
  return (
    <Tooltip content={tool.hint ?? tool.label} placement="top">
      <RACButton className="socle-cp-tool" aria-label={tool.label} onPress={onPress}>
        {tool.icon}
      </RACButton>
    </Tooltip>
  );
}

type Typing = Extract<CompanionState, { kind: "typing" }>;

function Field({ state }: { state: Typing }) {
  const m = useMessages();
  const field = useRef<HTMLTextAreaElement>(null);
  // Un texte déjà là : le curseur à la fin, et la dernière ligne visible (D-893).
  useEffect(() => {
    const node = field.current;
    if (!node) return;
    node.focus({ preventScroll: true });
    node.setSelectionRange(node.value.length, node.value.length);
    node.scrollTop = node.scrollHeight;
  }, []);
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    const text = state.value.trim();
    if (text) state.onSubmit(text);
  };
  return (
    <span className="socle-cp-field">
      <span aria-hidden="true">{state.value ? `${state.value}\u200b` : state.placeholder}</span>
      <textarea
        ref={field}
        rows={1}
        value={state.value}
        placeholder={state.placeholder}
        aria-label={state.label ?? m.floatingMessage}
        onChange={(event) => state.onChange(event.currentTarget.value)}
        onKeyDown={onKeyDown}
      />
    </span>
  );
}

/**
 * La dictée (D-893) : cinq lignes au plus, toujours les dernières. La vue suit la fin à chaque mot et à chaque changement
 * de largeur ; la molette remonte, un nouveau mot la ramène. Un fondu en haut dit qu'il y a du texte avant.
 * Un lecteur d'écran lit les mots nouveaux, pas toute la dictée à chaque mot.
 */
function Dictation({ text, placeholder }: { text: string; placeholder?: string | undefined }) {
  const m = useMessages();
  const zone = useRef<HTMLSpanElement>(null);
  const [heard, setHeard] = useState({ text, added: "" });
  if (heard.text !== text) setHeard({ text, added: text.startsWith(heard.text) ? text.slice(heard.text.length).trim() : text.split(" ").slice(-6).join(" ") });
  useLayoutEffect(() => {
    const node = zone.current;
    if (!node) return;
    const mark = () => {
      node.toggleAttribute("data-before", node.scrollTop > 2);
      // Ce qui défile se lit au clavier.
      if (node.scrollHeight - node.clientHeight > 2) node.tabIndex = 0;
      else node.removeAttribute("tabindex");
    };
    const end = () => {
      node.scrollTop = node.scrollHeight;
      mark();
    };
    end();
    node.addEventListener("scroll", mark, { passive: true });
    const watcher = new ResizeObserver(end);
    watcher.observe(node);
    return () => {
      node.removeEventListener("scroll", mark);
      watcher.disconnect();
    };
  }, [text]);
  return (
    <>
      <span ref={zone} aria-label={text ? undefined : m.floatingListening} className={cx("socle-cp-line socle-cp-heard", !text && "socle-cp-soft")}>
        {text || placeholder}
      </span>
      <VisuallyHidden>
        <span aria-live="polite">{heard.added}</span>
      </VisuallyHidden>
    </>
  );
}

type PillState = Extract<CompanionState, { kind: "listening" | "typing" | "saying" | "agents" }>;

/** Les agents sur une ligne à eux, hors de la barre : ils se serrent quand ils sont nombreux. */
type LinePlace = CompanionPlace & { step?: number };

/**
 * La place des agents (D-898), selon le choix de l'app : `line`, sur une ligne à gauche du visage ; `arc`, autour de
 * l'icône. `isInline` : la ligne tient dans la barre ; sinon la scène la pose à côté d'elle (`rowPlace`). `w` : largeur de
 * la pastille.
 */
export function agentSpots(place: CompanionPlace, count: number, layout: CompanionAgentsLayout = "line"): { isInline: boolean; d: number; w: number; spots: { x: number; y: number }[] } {
  const { x, y, side, room, width } = place;
  const { agent, h } = metricsOf(place);
  const step = place.home?.step ?? (place as LinePlace).step ?? agent + 13;
  // Le contour épouse les avatars : même marge autour du premier agent et du visage.
  const w = count * step + h;
  if (layout === "line")
    return { isInline: place.layout === "inline" && w - h / 2 <= room, d: agent, w, spots: Array.from({ length: count }, (_, i) => ({ x: snap(x) - (count - i) * step, y })) };
  const d = 38;
  const dir = side === "top" ? 1 : -1;
  const spots: { x: number; y: number }[] = [];
  for (let ring = 0; spots.length < count && ring < 12; ring++) {
    const r = 104 + ring * 54;
    // Quatre agents au large sur le premier arc, comme la maquette ; au-delà, l'arc se remplit.
    const left = count - spots.length;
    const fits = Math.floor(((110 * Math.PI) / 180) * (r / (d + 14))) + 1;
    const onRing = ring === 0 && left <= 4 ? 4 : fits;
    for (let i = 0; i < onRing && spots.length < count; i++) {
      const a = ((145 - (i * 110) / (onRing - 1)) * Math.PI) / 180;
      const spot = { x: x + r * Math.cos(a), y: y + dir * (r * Math.sin(a) - 4) };
      if (spot.x + d / 2 + 5 <= width - EDGE && spot.x - d / 2 - 5 >= EDGE) spots.push(spot);
    }
  }
  return { isInline: false, d, w, spots };
}

function Pill({
  name,
  place,
  state,
  isLeaving,
  face,
  isWorking,
  nav,
  navWidth,
  onFace,
  onTool,
}: {
  name: string;
  place: CompanionPlace;
  state: PillState;
  isLeaving: boolean;
  face: ReactNode;
  isWorking: boolean;
  /** Le compte de la pile ouverte, à gauche des agents. */
  nav?: ReactNode;
  navWidth: number;
  onFace?: ((isMouse: boolean) => void) | undefined;
  onTool?: ((id: string) => void) | undefined;
}) {
  const pill = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const entered = useRef(false);
  const { layout, side, x, y, bar, width } = place;
  const size = metricsOf(place);
  const isField = state.kind === "listening" || state.kind === "typing";
  const isRow = state.kind === "agents";
  const row = isRow ? state.agents.length : 0;
  const isCollapsed = isLeaving && layout === "inline";

  // La forme suit son contenu : elle se mesure après le rendu, puis se déroule en CSS.
  useLayoutEffect(() => {
    const shape = pill.current;
    const inner = box.current;
    const words = text.current;
    if (!shape || !inner || !words) return;
    const { h, min, max } = metricsOf(place);
    // La dictée et la saisie défilent (D-893) : la mesure les remet un instant sur une ligne, elles gardent leur place.
    const scrolled = words.querySelector<HTMLElement>(".socle-cp-heard, textarea");
    const fit = () => {
      let w: number;
      let tall = h;
      const top = scrolled?.scrollTop ?? 0;
      const isAtEnd = scrolled ? scrolled.scrollHeight - scrolled.clientHeight - top <= 2 : false;
      if (isRow) {
        w = agentSpots(place, row).w + navWidth;
        delete shape.dataset.long;
        words.style.width = "0";
      } else {
        delete shape.dataset.long;
        words.style.width = "";
        const natural = Math.ceil(inner.offsetWidth);
        w = Math.max(natural, isField ? min : 0);
        const others = natural - words.offsetWidth;
        if (w > max) {
          shape.dataset.long = "";
          w = max;
        }
        words.style.width = `${Math.max(0, w - others)}px`;
        tall = Math.max(h, inner.offsetHeight);
      }
      if (isCollapsed) {
        w = h;
        tall = h;
      }
      if (scrolled) scrolled.scrollTop = isAtEnd ? scrolled.scrollHeight : top;
      const left = layout === "inline" ? snap(x + h / 2) - w : Math.max(EDGE, Math.min(snap(x - w / 2), width - EDGE - w));
      shape.style.width = `${w}px`;
      shape.style.height = `${tall}px`;
      shape.style.left = `${left}px`;
      shape.style.transformOrigin = `${x - left}px ${side === "top" ? 0 : tall}px`;
    };
    fit();
    // Première image : elle part de l'icône, puis se déroule. Le navigateur doit voir ce départ une fois.
    if (!entered.current) {
      entered.current = true;
      const { width: w, left } = shape.style;
      shape.dataset.entering = "";
      if (layout === "inline") {
        shape.style.width = `${h}px`;
        shape.style.left = `${snap(x + h / 2) - h}px`;
      }
      shape.getBoundingClientRect();
      delete shape.dataset.entering;
      shape.style.width = w;
      shape.style.left = left;
    }
    const watcher = new ResizeObserver(fit);
    watcher.observe(words.firstElementChild ?? words);
    // « Annuler » disparaît seul à la fin de son délai : la forme se resserre.
    if (words.nextElementSibling) watcher.observe(words.nextElementSibling);
    return () => watcher.disconnect();
  }, [place, state, isField, isRow, row, navWidth, isCollapsed, layout, side, x, width]);

  const isInline = layout === "inline";
  const edge = isInline ? (side === "top" ? { top: snap(y - size.h / 2) } : { bottom: `calc(100% - ${snap(y + size.h / 2)}px)` }) : side === "top" ? { top: bar + 8 } : { bottom: bar + 10 };
  const line = (size.h - 20) / 2;
  const tools = state.kind === "listening" || state.kind === "saying" ? state.tools : undefined;
  const undo = state.kind === "saying" ? state.undo : undefined;
  const press = state.kind === "saying" ? state.onPress : undefined;
  return (
    <div
      ref={pill}
      data-cp-area=""
      data-leaving={isLeaving || undefined}
      data-clickable={press ? "" : undefined}
      className="socle-cp-pill"
      style={{ ...edge, borderRadius: size.round }}
    >
      {state.kind === "listening" && <Waves level={state.level} />}
      {nav && (
        <span className="socle-cp-nav-place" style={{ right: agentSpots(place, row).w, width: navWidth }}>
          {nav}
        </span>
      )}
      <span ref={box} className="socle-cp-box">
        <span
          ref={text}
          className="socle-cp-text"
          style={{ padding: isRow ? 0 : `${line}px ${tools?.length || undo ? size.end / 2 : size.end}px ${line}px ${size.start}px`, fontSize: size.font }}
        >
          {state.kind === "typing" ? (
            <Field state={state} />
          ) : state.kind === "listening" ? (
            <Dictation text={state.text} placeholder={state.placeholder} />
          ) : state.kind === "saying" ? (
            <span role="status" className="socle-cp-line" key={`${state.id ?? ""}${state.by ?? ""}${state.text}`}>
              {press ? (
                <RACButton className="socle-btn cursor-pointer text-start [white-space:inherit]" onPress={press}>
                  <Words text={state.text} by={state.by} marks={state.marks} />
                </RACButton>
              ) : (
                <Words text={state.text} by={state.by} marks={state.marks} />
              )}
            </span>
          ) : null}
        </span>
        {(tools?.length || undo) && (
          <span style={{ display: "flex", alignItems: "center", height: size.h, paddingInlineEnd: isInline ? 0 : 9 }}>
            <Tools tools={tools} onTool={onTool} undo={undo} />
          </span>
        )}
        {isInline && (
          <RACButton
            key={state.kind === "saying" && state.isNew ? `new-${state.id ?? state.text}` : "face"}
            aria-label={name}
            data-rings={(state.kind === "saying" && state.isNew) || undefined}
            {...(onFace ? { onPress: (event) => onFace(event.pointerType === "mouse") } : {})}
            className={cx("socle-cp-face", isWorking && "socle-cp-works")}
            style={{ width: size.face, height: size.face, margin: (size.h - size.face) / 2 }}
          >
            {face}
          </RACButton>
        )}
      </span>
    </div>
  );
}

function SignClock({ meter }: { meter: SoundMeter }) {
  return <span className="socle-cp-clock">{useMeterClock(meter)}</span>;
}

/**
 * Le signe d'enregistrement (D-861). Il peut rester des heures : aucune animation, un tracé redessiné cinq fois par
 * seconde au plus, une durée par seconde. La pastille ouverte le recouvre, et il se tait.
 */
const Sign = memo(function Sign({ recording, place, name, face, isCovered, onFace }: { recording: CompanionRecording; place: CompanionPlace; name: string; face: ReactNode; isCovered: boolean; onFace?: ((isMouse: boolean) => void) | undefined }) {
  const m = useMessages();
  const node = useRef<HTMLDivElement>(null);
  const { layout, side, x, y, bar, room, width } = place;
  const isInline = layout === "inline";
  const size = metricsOf(place);
  const h = isInline ? size.h : SIGN.h;
  useLayoutEffect(() => {
    const sign = node.current;
    if (!sign) return;
    const fit = () => {
      const w = sign.getBoundingClientRect().width;
      sign.style.left = `${isInline ? snap(x + h / 2) - w : Math.max(EDGE, Math.min(x - w / 2, width - EDGE - w))}px`;
    };
    fit();
    // « 59:59 », puis « 1:00:00 » : il s'élargit.
    const watcher = new ResizeObserver(fit);
    watcher.observe(sign);
    return () => watcher.disconnect();
  }, [isInline, x, h, width]);
  const { phase, meter, label, onStop } = recording;
  const edge = isInline ? (side === "top" ? { top: snap(y - h / 2) } : { bottom: `calc(100% - ${snap(y + h / 2)}px)` }) : side === "top" ? { top: bar + 8 } : { bottom: bar + 10 };
  return (
    <div
      ref={node}
      role="group"
      aria-label={label}
      data-cp-area=""
      data-leaving={isCovered || undefined}
      data-phase={phase}
      inert={isCovered}
      className="socle-cp-sign"
      style={{ ...edge, height: h, borderRadius: isInline ? size.round : 12 }}
    >
      <Tooltip content={m.meetingStop} placement="top">
        <RACButton className="socle-cp-tool socle-cp-stop" aria-label={`${m.meetingStop} : ${label}`} onPress={onStop}>
          <Square size={11} fill="currentColor" />
        </RACButton>
      </Tooltip>
      <SignClock meter={meter} />
      {phase === "muted" ? (
        <span role="img" aria-label={m.meetingMuted} title={m.meetingMuted} className="socle-cp-mute">
          <MicOff />
        </span>
      ) : (
        !isCovered && (!isInline || room >= SIGN_ROOM[side]) && (
          <span className="socle-cp-level">
            <LiveWave meter={meter} bars={14} every={190} height="h-full" />
          </span>
        )
      )}
      {isInline && face && (
        <RACButton aria-label={name} {...(onFace ? { onPress: (event) => onFace(event.pointerType === "mouse") } : {})} className="socle-cp-face" style={{ width: size.face, height: size.face, marginInlineStart: 0 }}>
          {face}
        </RACButton>
      )}
    </div>
  );
});

type Asking = Extract<CompanionState, { kind: "asking" }>;

/** La demande : l'objet dépasse, la bulle, les réponses. Au oui, l'objet joue son geste. */
function Ask({
  place,
  state,
  gesture,
  isStill,
  onPlayed,
}: {
  place: CompanionPlace;
  state: Asking | null;
  /** Le geste à jouer, avec son objet : la demande s'efface. */
  gesture: { id: string; sheet: CompanionSheet } | null;
  isStill: boolean;
  onPlayed: (id: string) => void;
}) {
  const m = useMessages();
  const block = useRef<HTMLDivElement>(null);
  const object = useRef<HTMLDivElement>(null);
  const isWide = Boolean(state?.content);
  const w = Math.min(isWide ? MAX_W : 344, place.width - 2 * EDGE);
  const left = Math.max(EDGE, Math.min(snap(place.x - w / 2), place.width - EDGE - w));
  const edge = place.side === "top" ? { top: place.bar + 14 } : { bottom: place.bar + 10 };
  const sheet = gesture?.sheet ?? state?.sheet;
  const gestureId = gesture?.id ?? null;
  const { x, y } = place;

  useEffect(() => {
    if (!gestureId) return;
    const target = object.current;
    if (!target || isStill || prefersStill()) {
      const id = window.setTimeout(() => onPlayed(gestureId), 0);
      return () => window.clearTimeout(id);
    }
    return playGesture(target, { x, y }, () => onPlayed(gestureId));
  }, [gestureId, isStill, onPlayed, x, y]);

  const kind = sheet?.kind;
  const paper = sheet && <Sheet sheet={sheet} />;
  const items = state?.items;
  const answers = state?.answers;
  return (
    <div
      ref={block}
      role={state ? "alertdialog" : undefined}
      aria-label={state ? [state.lead, state.question].filter(Boolean).join(" ") || undefined : undefined}
      aria-hidden={gesture ? true : undefined}
      data-leaving={gesture ? "" : undefined}
      data-wide={isWide || undefined}
      className="socle-cp-ask"
      style={{ left, ...edge }}
    >
      {paper && (
        <div ref={object} data-cp-area={state ? "" : undefined} data-kind={kind} data-alone={state ? undefined : ""} className="socle-cp-object">
          {paper}
        </div>
      )}
      {state && (state.question || state.lead || state.content) && (
        <div data-cp-area="" data-opens={state.onOpenSheet ? (state.onClose ? "closes" : "alone") : undefined} className="socle-cp-bubble">
          {state.lead && <span className="socle-cp-lead">{state.lead}</span>}
          {state.question}
          {state.content && (
            // biome-ignore lint/a11y/noNoninteractiveTabindex: zone qui défile, lue au clavier.
            <div className="socle-cp-content" data-alone={state.lead || state.question ? undefined : ""} tabIndex={0}>
              {state.content}
            </div>
          )}
          {(state.onOpenSheet || state.onClose) && (
            <span className="socle-cp-close">
              {state.onOpenSheet && <ToolButton tool={{ id: "open", label: m.companionOpen, icon: <Maximize size={14} /> }} onPress={state.onOpenSheet} />}
              {state.onClose && <ToolButton tool={{ id: "close", label: m.floatingClose, icon: <X size={14} /> }} onPress={state.onClose} />}
            </span>
          )}
        </div>
      )}
      {items && items.length > 0 && (
        <div role="group" aria-label={m.floatingItems} data-cp-area="" data-stacked="" data-tip-frame="" className="socle-cp-answers">
          {items.map((item) => (
            <Tooltip key={item.id} content={item.hint ?? item.title} isBesideFrame>
              <RACButton className="socle-cp-answer socle-cp-item" onPress={() => state?.onItem?.(item.id)}>
                {item.number !== undefined && <b>{item.number}</b>}
                <span>
                  {item.title}
                  {item.detail && <small>{item.detail}</small>}
                </span>
                {item.status && <b>{item.status}</b>}
              </RACButton>
            </Tooltip>
          ))}
        </div>
      )}
      {answers && answers.length > 0 && (
        <div data-cp-area="" data-tip-frame="" className="socle-cp-answers">
          {answers.map((answer) => (
            <Tooltip key={answer.id} content={answer.hint ?? answer.label} isBesideFrame>
              <RACButton
                data-primary={answer.isPrimary || undefined}
                isDisabled={answer.isDisabled ?? false}
                className="socle-cp-answer"
                onPress={() => state?.onAnswer?.(answer.id)}
              >
                {answer.label}
              </RACButton>
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  );
}

/** Son visage, chez lui dans la barre (D-872). La pastille ouverte pose le sien au même endroit : celui-ci se tait. */
function HomeFace({ name, place, face, isWorking, count, isCovered, onFace }: { name: string; place: CompanionPlace; face: ReactNode; isWorking: boolean; count: number; isCovered: boolean; onFace?: ((isMouse: boolean) => void) | undefined }) {
  const m = useMessages();
  const { face: size } = metricsOf(place);
  return (
    <span
      data-cp-area=""
      data-leaving={isCovered || undefined}
      aria-hidden={isCovered || undefined}
      inert={isCovered}
      className="socle-cp-home"
      style={{ left: snap(place.x - size / 2), top: snap(place.y - size / 2), width: size, height: size }}
    >
      <RACButton
        aria-label={count > 0 ? `${name}, ${m.companionToSee(count)}` : name}
        {...(onFace ? { onPress: (event) => onFace(event.pointerType === "mouse") } : {})}
        className={cx("socle-cp-face size-full", isWorking && "socle-cp-works")}
      >
        {face}
      </RACButton>
      {count > 0 && (
        // Une clé par nombre : il rebondit à chaque nouvelle.
        <span key={count} aria-hidden="true" className="socle-cp-count">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </span>
  );
}

type Agents = Extract<CompanionState, { kind: "agents" }>;

/** Les agents, et la phrase de l'un d'eux : elle passe de l'un à l'autre, puis suit la souris et le clavier. */
function AgentRow({ place, layout, state, isCovered, isPointerAway, chosen, isQuiet, onShape }: { place: CompanionPlace; layout: CompanionAgentsLayout; state: Agents; isCovered: boolean; isPointerAway: boolean; chosen: string | undefined; isQuiet: boolean; onShape: () => void }) {
  const m = useMessages();
  const press = useDoublePress(state.onAgent, state.onAgentOpen);
  const { agents } = state;
  // Rien n'est choisi à l'ouverture (D-865) : un agent se nomme sous une souris qui bouge, ou au clavier.
  const [pointed, setPointed] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const caption = useRef<HTMLDivElement>(null);
  const leaving = useRef(0);
  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = window.setTimeout(() => {
      leaving.current = 0;
      setPointed(null);
    }, CAPTION_LEAVE_MS);
  }, []);
  const stay = useCallback(() => {
    window.clearTimeout(leaving.current);
    leaving.current = 0;
  }, []);
  // La ligne s'ouvre parfois sous une souris immobile : le navigateur annonce alors un survol. La première position sert
  // de repère ; seul un vrai déplacement compte. À l'écran, car la fenêtre aussi peut bouger.
  const from = useRef<string | null>(null);
  const onPointerMove = (event: ReactPointerEvent) => {
    if (event.pointerType === "touch") return;
    const at = `${event.screenX},${event.screenY}`;
    // Venue d'ailleurs d'un seul coup : le navigateur donne son déplacement, nul pour un survol sans geste.
    const hasMoved = from.current === null ? Boolean(event.movementX || event.movementY) : from.current !== at;
    from.current = at;
    if (!hasMoved || !(event.target instanceof Element)) return;
    stay();
    const id = event.target.closest<HTMLElement>("[data-cp-agent]")?.dataset.cpAgent;
    if (id !== undefined) setPointed(id);
  };
  useEffect(() => stay, [stay]);
  useEffect(() => {
    if (!isPointerAway) return;
    leave();
    return stay;
  }, [isPointerAway, leave, stay]);
  const isLine = layout === "line";
  const { d, spots } = agentSpots(place, agents.length, layout);
  // La pile est ouverte juste au-dessus : aucune étiquette sur elle. Le nom reste dans le bouton et sa bulle d'aide.
  const said = isCovered || isQuiet ? undefined : (agents.find((agent) => agent.id === pointed) ?? agents.find((agent) => agent.id === focused));
  const saidId = said?.id;
  const index = agents.findIndex((agent) => agent.id === saidId);
  const top = place.side === "top";
  // En arcs, la phrase se pose au-delà du dernier agent.
  const anchor = isLine ? spots[index] : { x: place.x, y: top ? Math.max(...spots.map((s) => s.y)) : Math.min(...spots.map((s) => s.y)) };
  const ax = anchor?.x ?? place.x;
  const { width } = place;
  // biome-ignore lint/correctness/useExhaustiveDependencies: un autre agent change la largeur mesurée ; sans agent, l'étiquette part.
  useLayoutEffect(() => {
    const node = caption.current;
    if (!node) {
      onShape();
      return;
    }
    const fit = () => {
      const left = Math.max(EDGE, Math.min(ax - node.offsetWidth / 2, width - EDGE - node.offsetWidth));
      node.style.left = `${left}px`;
      node.style.setProperty("--cp-tip", `${ax - left}px`);
      // Sa zone aussi : « Arrêter » se clique.
      onShape();
    };
    fit();
    const watcher = new ResizeObserver(fit);
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [ax, width, saidId, onShape]);
  return (
    <div role="group" aria-label={m.floatingAgents} style={{ display: "contents" }} onPointerMove={onPointerMove} onPointerLeave={leave}>
      {agents.map((agent, i) => {
        const at = spots[i];
        if (!at) return null;
        const label = agent.isFailed && !agent.isWorking ? m.floatingAgentFailed(agent.name) : agent.isWorking ? m.floatingAgentWorks(agent.name) : agent.name;
        return (
          <RACButton
            key={agent.id}
            aria-label={label}
            {...(state.onAgentOpen ? { "aria-pressed": agent.id === chosen } : {})}
            data-chosen={agent.id === chosen || undefined}
            data-cp-area=""
            data-cp-agent={agent.id}
            data-hue={agent.hue || undefined}
            data-logo={agent.logo ? "" : undefined}
            data-rested={!agent.isWorking || undefined}
            data-speaks={agent.id === saidId || undefined}
            data-free={isLine ? undefined : ""}
            data-home={place.home ? "" : undefined}
            data-leaving={isCovered || undefined}
            onFocus={(event) => setFocused(event.target.matches(":focus-visible") ? agent.id : null)}
            onBlur={(event) => !caption.current?.contains(event.relatedTarget) && setFocused(null)}
            onPress={(event) => press(agent.id, event.pointerType === "mouse")}
            className={cx("socle-cp-agent", agent.isWorking ? "socle-cp-works" : agent.isFailed && "socle-cp-failed")}
            style={
              {
                ...(agent.hue ? { "--hue": `var(--hue-${agent.hue})` } : {}),
                left: snap(at.x - d / 2),
                top: snap(at.y - d / 2),
                width: d,
                height: d,
                "--fx": `${place.x - at.x}px`,
                "--fy": `${place.y - at.y}px`,
                animationDelay: `${((isLine ? agents.length - i - 1 : i) * 0.06).toFixed(2)}s`,
              } as CSSProperties
            }
          >
            {agent.logo ? <img src={agent.logo} alt="" draggable={false} onLoad={markTone} /> : agent.icon}
          </RACButton>
        );
      })}
      {said && anchor && (
        <div
          ref={caption}
          data-cp-area=""
          data-pointed={isLine || undefined}
          className="socle-cp-caption"
          style={{ top: top ? anchor.y + d / 2 + 12 : anchor.y - d / 2 - 12 - 30 }}
          onBlur={() => setFocused(null)}
        >
          <span>
            <span className="socle-cp-strong">{said.name}</span>
            {said.doing && ` ${said.doing}`}
          </span>
          {said.tool && <ToolButton tool={said.tool} onPress={() => state.onAgentTool?.(said.id, said.tool?.id ?? "")} />}
        </div>
      )}
    </div>
  );
}

const isPill = (state: CompanionState): state is PillState =>
  state.kind === "listening" || state.kind === "typing" || state.kind === "saying" || state.kind === "agents";

function CompanionView({ name, place: found, state, recording, face, isWorking = false, team, stack, count: waiting = 0, onFace, onFaceOpen, onFaceMenu, onTool, onDismiss, onAreas, onRest, isStill = false, isPointerAway = false, agentsLayout = "line" }: CompanionProps) {
  const stage = useRef<HTMLElement>(null);
  const isRecording = recording !== undefined;
  const count = team?.agents.length ?? 0;
  // La barre peut avoir plus de place libre que la scène : rien ne se pose hors de la scène, il serait coupé (D-883).
  const icon = useMemo((): CompanionPlace => (found.home ? found : { ...found, room: Math.min(found.room, found.x - EDGE) }), [found]);
  // Le signe d'enregistrement : à la place de la pastille ; chez lui dans la barre, à gauche de son équipe, s'il y tient.
  const signPlace = useMemo((): CompanionPlace => {
    if (!icon.home) return icon;
    const { h, face: side } = metricsOf({ ...icon, layout: "inline" });
    const taken = count * icon.home.step + side / 2 + HOME_SIGN.gap;
    const free = icon.room - taken;
    if (free < HOME_SIGN.room) return { ...icon, layout: "outside" };
    return { ...icon, layout: "inline", x: icon.x - taken - h / 2, room: free + h / 2 };
  }, [icon, count]);
  // Hors de la barre, le signe reste sur l'icône : la pastille, la bulle et les agents se posent au-delà de lui.
  const place = useMemo(() => {
    if (!isRecording || signPlace.layout !== "outside") return icon;
    const lift = SIGN.h + SIGN.gap;
    // Chez lui dans la barre, son visage n'en bouge pas.
    if (icon.home) return { ...icon, bar: icon.bar + lift };
    return { ...icon, bar: icon.bar + lift, y: icon.y + (icon.side === "top" ? lift : -lift) };
  }, [icon, signPlace, isRecording]);
  // Le geste déjà joué : sa phrase peut venir.
  const [played, setPlayed] = useState<string | null>(null);
  // La dernière phrase, tant qu'elle rentre dans l'icône ; la dernière demande, tant que son geste joue.
  const [lastPill, setLastPill] = useState<PillState | null>(null);
  const [lastAsk, setLastAsk] = useState<Asking | null>(null);
  // Combien d'agents en arcs : la pile garde sa place après eux.
  const [arcCrew, setArcCrew] = useState(0);
  const [isGone, setGone] = useState(false);
  const [seen, setSeen] = useState<CompanionState | null>(null);
  if (seen !== state) {
    setSeen(state);
    if (isPill(state)) setLastPill(state);
    if (state.kind === "agents") setArcCrew(state.agents.length);
    if (state.kind === "asking") {
      setLastAsk(state);
      setPlayed(null);
    }
  }
  const gesture = state.kind === "saying" && state.gesture && state.gesture.id !== played ? state.gesture : null;
  const shown = isPill(state) && !gesture ? state : null;
  const agents = state.kind === "agents" ? state : null;
  // Chez lui dans la barre, son équipe y a toujours sa place : l'app l'a comptée.
  const barPlace = useMemo((): CompanionPlace => (place.home ? { ...place, layout: "inline", room: Number.MAX_SAFE_INTEGER } : place), [place]);
  const isHome = Boolean(place.home);
  // Chez lui dans la barre, son équipe est dans la barre : toujours une ligne.
  const layout = isHome ? "line" : agentsLayout;
  const isArc = layout === "arc";
  const isRow = agents ? !isArc && agentSpots(barPlace, agents.agents.length).isInline : true;
  const pillOpen = Boolean(shown && isRow);
  // Ouverte dans la barre, la pastille prend la place de l'équipe.
  const isCovered = pillOpen && !agents && place.layout === "inline";
  const row = agents ?? (isHome && team && count > 0 ? { ...team, kind: "agents" as const } : null);
  const asked = state.kind === "asking" ? state : gesture && lastAsk?.id === gesture.id ? lastAsk : null;

  // La pile ouverte : son compte se pose dans la barre s'il y tient, sinon entre elle et la barre.
  const isStacked = stack?.isOpen ?? false;
  const waits = stack?.cards.length ?? 0;
  const hasNav = isStacked && waits > 0;
  const [navSizes, setNavSizes] = useState<Record<keyof typeof NAV, number>>(NAV);
  const isLifted = agents !== null && !isHome && !isArc && !isRow;
  // La ligne qui se referme garde sa place jusqu'au bout.
  const crew = (agents ?? (lastPill?.kind === "agents" ? lastPill : null))?.agents.length ?? 0;
  const isApart = crew > 0 && !isHome && !isArc && !agentSpots(barPlace, crew).isInline;
  // Sans place dans la barre, la même ligne se pose à côté d'elle, avec ou sans pile (D-898). La place du compte y est
  // gardée d'avance : une pile qui arrive ou part ne déplace aucun agent. Nombreux, ils se serrent.
  const rowPlace = useMemo((): LinePlace => {
    if (!isApart) return barPlace;
    const { h, agent } = metricsOf({ ...barPlace, layout: "inline" });
    const away = barPlace.bar + STACK.gap + h / 2 - icon.bar / 2;
    const room = barPlace.x - EDGE;
    const left = room - h / 2 - Math.max(NAV.tight, navSizes.tight, navSizes.single);
    return { ...barPlace, layout: "inline", room, step: Math.min(agent + 13, left / crew), y: icon.y + (barPlace.side === "top" ? away : -away) };
  }, [barPlace, icon, isApart, crew, navSizes]);
  const isLine = pillOpen || isLifted;
  // Ce qui reste à gauche des agents : la pastille dépasse l'icône de la moitié de sa hauteur.
  const spare = (isLifted ? rowPlace : place).room + metricsOf(rowPlace).h / 2 - agentSpots(rowPlace, crew).w;
  const fits = (size: keyof typeof NAV) => spare >= navSizes[size];
  const short = waits < 2 ? "single" : "tight";
  const form = waits > 1 && fits("wide") ? "wide" : isLifted || fits(short) ? short : null;
  const navWidth = !hasNav || isHome || !agents || !isLine || !form ? 0 : navSizes[form];
  // La mesure ne vaut que pour la forme dessinée.
  const onNavWidth = useCallback((width: number) => {
    if (form && width > 0) setNavSizes((known) => (known[form] === width + NAV_PAD ? known : { ...known, [form]: width + NAV_PAD }));
  }, [form]);
  const isOutside = place.layout === "outside";
  const hasStrip = hasNav && navWidth === 0 && (isHome ? waits > 1 && !(pillOpen && isOutside) : agents !== null);
  // En arcs, la pile et son compte se posent après le dernier arc ; ils y restent quand il parle.
  const reach = useMemo(() => (isArc && arcCrew > 0 ? Math.max(...agentSpots(place, arcCrew, "arc").spots.map((s) => Math.abs(s.y - icon.y))) + icon.bar / 2 + 24 : 0), [isArc, arcCrew, place, icon]);
  const bar = Math.max(place.bar, Math.ceil(reach));
  // Selon la place, pas selon ce qu'il dit : la pile ne bouge pas quand il parle. Un compte sorti de la barre a sa ligne.
  const stackBar = bar + STACK.gap + (isOutside || isLifted || isArc || hasStrip || (isHome && waits > 1) ? STACK.line : 0);
  const stackWidth = Math.min(STACK.width, place.width - 2 * EDGE);
  const stackLeft = Math.max(EDGE, Math.min(snap(place.x - stackWidth / 2), place.width - EDGE - stackWidth));
  const wideWidth = Math.min(STACK.wide, place.width - 2 * EDGE);
  const wideLeft = Math.max(EDGE, Math.min(snap(place.x - wideWidth / 2), place.width - EDGE - wideWidth));

  // Le texte rentre, puis la pastille se retire. L'icône du système reprend sa place.
  const isRest = state.kind === "rest" && !isStacked;
  if (isGone && !isRest) setGone(false);
  // Une pile qui vient de se refermer finit sa sortie. Fermée depuis longtemps, elle ne retient rien.
  const [wasStacked, setWasStacked] = useState(isStacked);
  if (isStacked && !wasStacked) setWasStacked(true);
  useEffect(() => {
    if (!isRest) return;
    const id = window.setTimeout(() => {
      setGone(true);
      setWasStacked(false);
    }, isStill || prefersStill() ? 0 : LEAVE_MS[place.layout] + (wasStacked ? STACK_LEAVE_MS : 0));
    return () => window.clearTimeout(id);
  }, [isRest, isStill, place.layout, wasStacked]);
  useEffect(() => {
    if (isRest && isGone && !isRecording && !isHome) onRest?.();
  }, [isRest, isGone, isRecording, isHome, onRest]);

  const onPlayed = useCallback((id: string) => setPlayed(id), []);

  // Les zones où la souris agit : relues à chaque changement de forme, jamais pendant le rendu.
  const told = useRef("");
  const measure = useCallback(() => {
    const root = stage.current;
    if (!root || !onAreas) return;
    const areas = [...root.querySelectorAll<HTMLElement>("[data-cp-area]")].flatMap((node) => {
      if (node.closest("[data-leaving]")) return [];
      // La forme d'arrivée, pas celle de l'image en cours : la pastille se déroule, l'app l'apprend une fois.
      const width = Number.parseFloat(node.style.width) || node.offsetWidth;
      const height = Number.parseFloat(node.style.height) || node.offsetHeight;
      let x = 0;
      let y = node.style.bottom ? node.offsetHeight - height : 0;
      for (let at: HTMLElement | null = node; at && at !== root; at = at.offsetParent as HTMLElement | null) {
        x += at.style.left ? Number.parseFloat(at.style.left) : at.offsetLeft;
        y += at.offsetTop;
      }
      return [{ x: Math.floor(x), y: Math.floor(y), width: Math.ceil(width), height: Math.ceil(height) }];
    });
    const key = JSON.stringify(areas);
    if (key === told.current) return;
    told.current = key;
    onAreas(areas);
  }, [onAreas]);
  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    measure();
    const watcher = new ResizeObserver(measure);
    for (const node of root.querySelectorAll("[data-cp-area]")) watcher.observe(node);
    return () => watcher.disconnect();
  });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.nativeEvent.isComposing || !onDismiss) return;
    // Traitée ici : l'app qui écoute aussi la fenêtre ne ferme pas deux fois.
    event.preventDefault();
    onDismiss();
  };
  const onContextMenu = (event: MouseEvent) => {
    if (!onFaceMenu || !(event.target instanceof Element) || !event.target.closest(".socle-cp-face")) return;
    event.preventDefault();
    onFaceMenu();
  };
  const mark = useMemo(() => face ?? <Tuxedo />, [face]);
  const pressFace = useDoublePress(onFace, onFaceOpen);
  const onFacePress = useMemo(() => (onFace ? (isMouse: boolean) => pressFace("face", isMouse) : undefined), [onFace, pressFace]);
  const line = shown && (isRow || isLifted) ? shown : lastPill;
  return (
    <section
      ref={stage}
      aria-label={name}
      data-layout={place.layout}
      data-side={place.side}
      data-state={state.kind}
      data-still={isStill || undefined}
      className="socle-cp"
      onKeyDown={onKeyDown}
      onContextMenu={onContextMenu}
      onTransitionEnd={measure}
    >
      {isHome && (
        <HomeFace name={name} place={barPlace} face={mark} isWorking={isWorking} count={waiting} isCovered={pillOpen && (isCovered || agents !== null)} onFace={onFacePress} />
      )}
      {recording && <Sign recording={recording} place={signPlace} name={name} face={isHome ? null : mark} isCovered={isHome ? isCovered : pillOpen && icon.layout === "inline"} onFace={onFacePress} />}
      {line && !(isRest && isGone) && (
        <Pill
          name={name}
          place={line.kind === "agents" ? rowPlace : place}
          state={line}
          isLeaving={!isLine}
          face={mark}
          isWorking={isWorking}
          nav={stack && navWidth > 0 ? <StackNav stack={stack} isTight={form === "tight"} onWidth={onNavWidth} /> : null}
          navWidth={navWidth}
          onFace={onFacePress}
          onTool={onTool}
        />
      )}
      {(asked || gesture) && (
        <Ask key={asked?.id ?? gesture?.id} place={place} state={asked} gesture={gesture} isStill={isStill} onPlayed={onPlayed} />
      )}
      {row && <AgentRow place={rowPlace} layout={layout} state={row} isCovered={isCovered} isPointerAway={isPointerAway} chosen={isStacked ? stack?.agent?.id : undefined} isQuiet={isStacked} onShape={measure} />}
      {stack && !(isRest && isGone) && (
        <Stack stack={stack} left={stackLeft} width={stackWidth} wideLeft={wideLeft} wideWidth={wideWidth} room={`calc(100cqh - ${stackBar + EDGE}px)`} edge={place.side === "top" ? { top: stackBar } : { bottom: stackBar }} originX={place.x} side={place.side} isStill={isStill || gesture !== null} onShown={measure} />
      )}
      {stack && hasStrip && (
        <div data-cp-area="" className="socle-cp-strip" style={{ right: place.width - stackLeft - stackWidth, height: STACK.strip, ...(place.side === "top" ? { top: bar + STACK.gap } : { bottom: bar + STACK.gap }) }}>
          <StackNav stack={stack} />
        </div>
      )}
    </section>
  );
}

/** L'assistant près de l'heure : il parle, demande et montre ses agents autour de son icône (D-728). Spec : Companion.spec.md. */
export const Companion: MemoExoticComponent<(props: CompanionProps) => ReactNode> = memo(CompanionView);
/** Durée des gestes, pour une app qui enchaîne : la phrase vient après. */
export const COMPANION_GESTURE_MS = GESTURE_MS;

Companion.displayName = "Companion";
Sign.displayName = "Companion.Sign";
SignClock.displayName = "Companion.SignClock";
Pill.displayName = "Companion.Pill";
Dictation.displayName = "Companion.Dictation";
Ask.displayName = "Companion.Ask";
HomeFace.displayName = "Companion.HomeFace";
AgentRow.displayName = "Companion.AgentRow";
Field.displayName = "Companion.Field";
Words.displayName = "Companion.Words";
Waves.displayName = "Companion.Waves";
Undo.displayName = "Companion.Undo";
Tools.displayName = "Companion.Tools";
ToolButton.displayName = "Companion.ToolButton";
