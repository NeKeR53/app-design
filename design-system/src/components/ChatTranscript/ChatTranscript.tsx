/*
 * Relevé d'une conversation avec un agent. Spec : ChatTranscript.spec.md. Décisions : D-375, D-697.
 * Comportement repris du relevé des apps de référence : colonne de 720 px, collé en bas à moins de 100 px,
 * recollé à chaque envoi ; « Nouveaux messages » et l'annonce de fin de réponse sont nouveaux (Chat-v1, Q10 A).
 * Relevé virtualisé comme celui de T3 Code (D-697) : tout le fil est donné, seuls les éléments à l'écran et à ses
 * abords sont montés, le dernier l'est toujours. Les hauteurs mesurées sont gardées par conversation ; un élément qui
 * change de hauteur au-dessus de la lecture est compensé, la lecture ne saute pas.
 * D-747 : un trait par message de l'utilisateur, à gauche ; il y remonte d'un clic, ou par Alt + flèches.
 * D-748 : bouton « Revenir en bas » dans la marge de droite ; ouvrir une ligne de travail ne déplace pas la page.
 */
import { Children, isValidElement, memo, type MemoExoticComponent, startTransition, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Focusable } from "react-aria-components/Focusable";
import { Tooltip } from "../Tooltip/Tooltip";
import { ArrowDown } from "../../icons";
import { ChatMarksContext, ChatScrollbarContext } from "../../lib/chatScrollbar";
import { buttonReset, cx, focusRing, nativeInsetFocusRing } from "../../lib/cx";
import { takeDeparture } from "../../lib/listMotion";
import { useMessages } from "../../provider/SocleProvider";
import { WorkSquares } from "../WorkSquares/WorkSquares";

/** Message de l'utilisateur, repéré par un trait à gauche du relevé (D-747). */
export interface TranscriptMark {
  /** `key` de l'enfant du relevé qui commence par ce message. */
  key: string;
  /** Texte du message, sur une ligne. */
  label: string;
}

export interface ChatTranscriptProps {
  /**
   * Messages et travail de l'agent : `ChatMessage`, `ActivityGroup`, `WorkStatus`, `WorkSummary`. Tout le fil, du
   * premier au dernier élément : chaque enfant direct est un élément du relevé, avec une `key` stable. Seuls ceux à
   * l'écran et à ses abords sont montés ; le dernier l'est toujours (D-697).
   */
  children?: ReactNode;
  /** Nom de la zone défilante, lu par le lecteur d'écran. Défaut : « Conversation » (i18n). */
  label?: string;
  /** Change à chaque envoi de l'utilisateur : le relevé revient en bas et s'y recolle. */
  followKey?: string | number;
  /**
   * Identifiant de la conversation affichée. La position de lecture lui est attachée : en quittant puis en rouvrant
   * la conversation (autre page, autre conversation), on la retrouve telle quelle ; en bas, le suivi continue et les
   * messages arrivés entre-temps sont déjà à l'écran (D-397). Les hauteurs mesurées lui sont aussi attachées (D-697).
   */
  scrollKey?: string;
  /**
   * Texte lu poliment, une fois, quand il change : la fin d'une réponse (« Réponse terminée »).
   * Laisser vide pendant que la réponse s'écrit : rien n'est lu mot à mot.
   */
  announce?: string;
  /**
   * Messages de l'utilisateur, dans l'ordre. À partir de deux, un trait chacun à gauche ; le survol ouvre la liste, un
   * clic y remonte. Alt + flèches passe de l'un à l'autre (D-747). Un relevé de moins de 480 px de large ne les montre pas.
   */
  marks?: readonly TranscriptMark[];
  /** L'agent travaille : « Revenir en bas » porte les neuf carrés au lieu de la flèche (D-748). */
  isWorking?: boolean;
  /** Contenu d'une conversation vide, en général un `EmptyState`. */
  empty?: ReactNode;
  /** Ligne de contexte en tête du relevé, au-dessus du premier message : « Depuis Notes · 24/11/2026 09:03 » (D-382). */
  context?: string;
  /** Détail de la ligne de contexte, montré en info-bulle au survol et au focus (le modèle utilisé). */
  contextDetail?: string;
}

/** Position de lecture : en bas (suivi), ou l'élément en tête de lecture et l'écart à son haut (D-397, D-697). */
type Position = { pinned: boolean; key: string | undefined; offset: number; top: number };
/** Position de lecture de chaque conversation (`scrollKey`), gardée le temps de la session (D-397). */
const positions = new Map<string, Position>();
/** Hauteurs mesurées des éléments de chaque conversation (`scrollKey`), les plus récemment ouvertes d'abord (D-697). */
const measures = new Map<string, Map<string, number>>();
/** Conversations dont les hauteurs restent en mémoire. */
const KEPT_MEASURES = 50;

/** Délai pendant lequel un défilement suit un geste de l'utilisateur (molette, doigt, clavier, barre de défilement). */
const USER_INPUT_MS = 400;

/** Distance au bas sous laquelle le relevé suit la réponse, au moins (Q10 A). */
export const STICK_DISTANCE = 100;

/**
 * Zone de reprise du suivi : le tiers de la hauteur visible, 100 px au moins (D-396). Dans ce tiers, la fin de la
 * conversation reste à l'écran ; au-delà, l'utilisateur lit autre chose.
 */
export function stickDistance(visibleHeight: number): number {
  return Math.max(STICK_DISTANCE, visibleHeight / 3);
}

/** Hauteur supposée d'un élément jamais mesuré, tant qu'aucun élément de la conversation ne l'a été. */
const ESTIMATED_HEIGHT = 160;
/** Marge montée au-dessus et au-dessous de l'écran : une hauteur visible, 600 px au moins (D-697). */
const OVERSCAN = 600;

/**
 * Éléments montés : de `start` à `end` compris, plus le dernier. `estimate` : hauteur supposée des éléments jamais
 * mesurés. Elle ne change qu'avec les éléments montés, et seulement en bas : sinon le haut des éléments montés
 * bougerait d'un rendu à l'autre (D-697).
 */
type Range = { start: number; end: number; estimate: number };
/** Élément en tête de lecture et son haut, dans le contenu de la zone : il ne bouge pas quand une hauteur change. */
type Anchor = { key: string; top: number };
/** Endroit lu : rang du message repéré, relevé quitté par le bas, et suite arrivée entre-temps. */
type Reading = { mark: number; away: boolean; unseen: boolean };
const AT_BOTTOM: Reading = { mark: -1, away: false, unseen: false };
/** Part de la hauteur visible où se juge le message lu. */
const READ_LINE = 0.4;
/** Air gardé au-dessus d'un message rejoint par son trait. */
const MARK_GAP = 10;
/** Durée pendant laquelle un message rejoint reste calé, le temps que ses voisins se montent. */
const GOAL_MS = 700;
/** Une ligne ouverte par un geste change de hauteur dans ce délai. */
const TOGGLE_MS = 500;

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Clé donnée par l'app, retrouvée dans celle que `Children.toArray` compose (« .$cle », « .0:$cle »). */
function ownKey(key: string): string {
  const nested = key.lastIndexOf(":$");
  return nested >= 0 ? key.slice(nested + 2) : key.startsWith(".$") ? key.slice(2) : key;
}
const escapedKey = (key: string) => key.replace(/=/g, "=0").replace(/:/g, "=2");

/** Rang, parmi les éléments, de chaque message repéré ; ceux qui ne sont plus au relevé sont ignorés. */
function markIndexes(marks: readonly TranscriptMark[], keys: readonly string[]): number[] {
  if (marks.length < 2) return [];
  const at = new Map(keys.map((key, i) => [ownKey(key), i]));
  return marks.map((mark) => at.get(escapedKey(mark.key)) ?? -1);
}

/** Éléments montés, et le moteur qui les a choisis : ceux d'une conversation quittée ne valent plus. */
type RangeState = { owner: TranscriptEngine | null; range: Range };

function measuresOf(scrollKey: string | undefined): Map<string, number> {
  if (!scrollKey) return new Map();
  const kept = measures.get(scrollKey) ?? new Map<string, number>();
  measures.delete(scrollKey);
  measures.set(scrollKey, kept);
  if (measures.size > KEPT_MEASURES) measures.delete(measures.keys().next().value as string);
  return kept;
}

/** Hauteur moyenne des éléments mesurés, arrondie ; `ESTIMATED_HEIGHT` si aucun ne l'est. */
function averageHeight(keys: readonly string[], heights: ReadonlyMap<string, number>): number {
  let sum = 0;
  let count = 0;
  for (const key of keys) {
    const height = heights.get(key);
    if (height !== undefined) {
      sum += height;
      count += 1;
    }
  }
  return count ? Math.round(sum / count) : ESTIMATED_HEIGHT;
}

/** Haut de chaque élément dans la liste (et la hauteur totale en dernier) : hauteur mesurée, sinon `estimate`. */
function offsetsOf(keys: readonly string[], heights: ReadonlyMap<string, number>, estimate: number): Float64Array {
  const offsets = new Float64Array(keys.length + 1);
  for (let i = 0; i < keys.length; i++) offsets[i + 1] = offsetAt(offsets, i) + (heights.get(keys[i] as string) ?? estimate);
  return offsets;
}

/** Haut de l'élément `i` (la hauteur totale pour `i` = nombre d'éléments). */
function offsetAt(offsets: Float64Array, i: number): number {
  return offsets[i] ?? 0;
}

/** Dernier élément dont le haut est au-dessus de `y`. */
function indexAt(offsets: Float64Array, count: number, y: number): number {
  let low = 0;
  let high = count - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (offsetAt(offsets, mid) <= y) low = mid;
    else high = mid - 1;
  }
  return low;
}

function sameRange(a: Range, b: Range): boolean {
  return a.start === b.start && a.end === b.end && a.estimate === b.estimate;
}

function rangeBetween(offsets: Float64Array, count: number, top: number, bottom: number, estimate: number): Range {
  return { start: indexAt(offsets, count, top), end: indexAt(offsets, count, bottom), estimate };
}

/** Éléments à monter avant toute mesure de la zone : autour de la position gardée, sinon la fin du fil. */
function openingRange(keys: readonly string[], heights: ReadonlyMap<string, number>, saved: Position | undefined): Range {
  const count = keys.length;
  const estimate = averageHeight(keys, heights);
  if (!count) return { start: 0, end: -1, estimate };
  const offsets = offsetsOf(keys, heights, estimate);
  const screen = typeof window === "undefined" ? 800 : window.innerHeight;
  const at = saved && !saved.pinned && saved.key ? keys.indexOf(saved.key) : -1;
  if (at >= 0) return rangeBetween(offsets, count, offsetAt(offsets, at) - screen, offsetAt(offsets, at) + 2 * screen, estimate);
  return rangeBetween(offsets, count, offsetAt(offsets, count) - 2 * screen, offsetAt(offsets, count), estimate);
}

/**
 * Défilement, suivi du bas, position gardée et éléments montés d'un relevé. Un seul objet par conversation affichée :
 * il lit le DOM dans les effets et les gestionnaires d'événements, jamais pendant le rendu.
 */
class TranscriptEngine {
  scroller: HTMLElement | null = null;
  list: HTMLElement | null = null;
  keys: readonly string[] = [];
  reportScrollbar: ((width: number) => void) | null = null;
  /** L'utilisateur est en bas : le relevé suit le contenu. */
  pinned = true;
  /**
   * Dernière position connue de la zone. Seul un défilement vers le haut décroche le suivi : un événement de
   * défilement lu après une croissance du contenu (le nôtre, différé d'une image) ne veut pas dire que l'utilisateur
   * est remonté (D-389).
   */
  lastTop = 0;
  /**
   * Instant du dernier geste de l'utilisateur sur la zone, et bouton de souris enfoncé (barre de défilement). Seul un
   * défilement qui suit un geste peut décrocher le suivi : ceux que le navigateur fait seul (contenu qui se charge,
   * panneau qui s'ouvre, largeur qui change) ne le décrochent jamais (D-397).
   */
  lastInput = 0;
  pointerDown = false;
  private anchor: Anchor | null = null;
  private readonly items = new Map<string, HTMLElement>();
  private observer: ResizeObserver | null = null;
  private previous: { count: number; last: string | undefined } | null = null;
  /** `followKey` du dernier envoi vu ; `undefined` avant le premier rendu (`seen` à faux). */
  private followSeen = false;
  private followKey: string | number | undefined;

  private setRange: (state: RangeState) => void = () => {};
  /** Endroit lu, donné aux repères et au bouton sans redessiner le relevé (D-747). */
  private reading: Reading = AT_BOTTOM;
  private readonly readers = new Set<() => void>();
  private marks: readonly number[] = [];
  /** Message à rejoindre : il reste calé en haut tant que ses voisins se montent. */
  private goal: { index: number; mark: number; until: number; smooth: boolean } | null = null;
  /** Ligne qu'un geste vient d'ouvrir ou de fermer, et son haut à ce moment. */
  private toggled: { key: string; top: number; at: number } | null = null;

  /** Éléments montés au dernier rendu ; `range` est le dernier choix, qui peut attendre son rendu (D-699). */
  private rendered: Range;

  constructor(
    readonly scrollKey: string | undefined,
    readonly heights: Map<string, number>,
    public range: Range,
  ) {
    this.rendered = range;
  }

  readonly subscribe = (reader: () => void) => {
    this.readers.add(reader);
    return () => {
      this.readers.delete(reader);
    };
  };

  readonly getReading = () => this.reading;

  private setReading(next: Partial<Reading>) {
    const now = { ...this.reading, ...next };
    if (now.mark === this.reading.mark && now.away === this.reading.away && now.unseen === this.reading.unseen) return;
    this.reading = now;
    for (const reader of this.readers) reader();
  }

  private setUnseen(unseen: boolean) {
    this.setReading({ unseen });
  }

  /** Message lu : le dernier qui commence au-dessus des deux cinquièmes de l'écran ; en bas, le dernier. */
  private updateReading() {
    const el = this.scroller;
    const list = this.list;
    if (!el || !list) return;
    let mark = -1;
    if (this.goal) mark = this.goal.mark;
    else if (this.marks.length) {
      if (el.scrollHeight - el.scrollTop - el.clientHeight < 8) mark = this.marks.length - 1;
      else {
        const offsets = offsetsOf(this.keys, this.heights, this.rendered.estimate);
        const line = el.scrollTop + el.clientHeight * READ_LINE - list.offsetTop;
        mark = 0;
        for (let i = 0; i < this.marks.length; i++) if ((this.marks[i] ?? -1) >= 0 && offsetAt(offsets, this.marks[i] as number) < line) mark = i;
      }
    }
    this.setReading({ mark, away: !this.pinned });
  }

  /** Remonte (ou descend) à un message de l'utilisateur : son haut en haut de l'écran, puis un éclat bref (D-747). */
  readonly toMark = (mark: number) => {
    const el = this.scroller;
    const list = this.list;
    const index = this.marks[mark] ?? -1;
    if (!el || !list || index < 0) return;
    this.pinned = false;
    this.toggled = null;
    const item = this.items.get(this.keys[index] as string);
    const smooth = Boolean(item) && !calm();
    this.goal = { index, mark, until: performance.now() + GOAL_MS, smooth };
    if (item) el.scrollTo({ top: this.topOf(item, el.getBoundingClientRect().top) - MARK_GAP, behavior: smooth ? "smooth" : "auto" });
    else {
      // Pas encore monté : on saute à sa place supposée, il s'y monte, puis se cale à sa vraie hauteur.
      el.scrollTop = list.offsetTop + offsetAt(offsetsOf(this.keys, this.heights, this.rendered.estimate), index) - MARK_GAP;
      this.updateRange();
    }
    this.updateReading();
    const goal = this.goal;
    setTimeout(() => {
      if (this.goal === goal) this.reachGoal(true);
    }, GOAL_MS);
    setTimeout(() => this.flash(index), 260);
  };

  /** Cale le message rejoint ; à la fin, la lecture reprend son cours ordinaire. */
  private reachGoal(end: boolean) {
    const el = this.scroller;
    const goal = this.goal;
    if (!el || !goal) return;
    const item = this.items.get(this.keys[goal.index] as string);
    if (item && (end || !goal.smooth)) {
      el.scrollTop = this.topOf(item, el.getBoundingClientRect().top) - MARK_GAP;
      this.lastTop = el.scrollTop;
    }
    if (!end) return;
    this.goal = null;
    this.pinned = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    this.captureAnchor();
    this.setReading({ away: !this.pinned });
    this.remember();
  }

  private flash(index: number) {
    const item = this.items.get(this.keys[index] as string);
    const body = item?.querySelector<HTMLElement>('[data-role="user"] [data-message-body]');
    if (!body || calm() || typeof body.animate !== "function") return;
    const ring = (width: number) => ({ boxShadow: `inset 0 0 0 ${width}px var(--accent)` });
    body.animate([ring(0), { ...ring(2), offset: 0.25 }, ring(0)], { duration: 900 });
  }

  /** Alt + flèches : le message d'avant, ou d'après. Remonter commence par le haut du message qu'on lit. */
  readonly step = (delta: -1 | 1): boolean => {
    const el = this.scroller;
    if (!el || !this.marks.length) return false;
    this.updateReading();
    const now = this.reading.mark;
    const item = this.items.get(this.keys[this.marks[now] ?? -1] as string);
    const above = !this.goal && item !== undefined && item.getBoundingClientRect().top < el.getBoundingClientRect().top - 1;
    this.toMark(Math.max(0, Math.min(this.marks.length - 1, delta < 0 && above ? now : now + delta)));
    return true;
  };

  private byUser() {
    return this.pointerDown || performance.now() - this.lastInput < USER_INPUT_MS;
  }

  /** Haut d'un élément dans le contenu de la zone, quelle que soit la position de défilement. */
  private topOf(item: HTMLElement, scrollerTop: number) {
    return item.getBoundingClientRect().top - scrollerTop + (this.scroller?.scrollTop ?? 0);
  }

  private toBottom() {
    const el = this.scroller;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    this.lastTop = el.scrollTop;
  }

  /** Élément en tête de lecture : le premier qui commence à l'écran, sinon celui qui couvre le haut de l'écran. */
  private captureAnchor() {
    const el = this.scroller;
    const list = this.list;
    if (!el || !list) return;
    const scrollerTop = el.getBoundingClientRect().top;
    const viewTop = el.scrollTop;
    const viewBottom = viewTop + el.clientHeight;
    let chosen: Anchor | null = null;
    for (const child of list.children) {
      const key = (child as HTMLElement).dataset.transcriptItem;
      if (key === undefined) continue;
      const top = this.topOf(child as HTMLElement, scrollerTop);
      if (top + (child as HTMLElement).offsetHeight <= viewTop) continue;
      if (top < viewTop) {
        chosen = { key, top };
        continue;
      }
      if (top < viewBottom) chosen = { key, top };
      break;
    }
    this.anchor = chosen;
  }

  /** Après un changement de hauteur ou d'éléments montés : en bas si l'on suit, sinon l'élément lu reste en place. */
  private settle() {
    const el = this.scroller;
    if (!el) return;
    if (this.goal) {
      this.reachGoal(false);
      return;
    }
    // Une ligne de travail ouverte par un geste : elle reste sous le doigt, la page ne saute pas en bas (D-748).
    const toggled = this.toggled;
    if (this.pinned && toggled && performance.now() - toggled.at < TOGGLE_MS) {
      this.pinned = false;
      this.anchor = { key: toggled.key, top: toggled.top };
      this.setReading({ away: true });
    }
    if (this.pinned) {
      this.toBottom();
      return;
    }
    const anchor = this.anchor;
    const item = anchor && this.items.get(anchor.key);
    if (!anchor || !item) {
      this.anchor = null;
      return;
    }
    const top = this.topOf(item, el.getBoundingClientRect().top);
    const shift = top - anchor.top;
    if (Math.abs(shift) > 0.5) {
      el.scrollTop += shift;
      this.lastTop = el.scrollTop;
    }
    this.anchor = { key: anchor.key, top };
    this.remember();
  }

  /** Monte les éléments de l'écran et de ses abords. */
  private updateRange() {
    const el = this.scroller;
    const list = this.list;
    const count = this.keys.length;
    // Zone cachée ou pas encore dessinée : les éléments montés ne changent pas.
    if (!el || !list || !count || !el.clientHeight) return;
    const current = this.rendered;
    const over = Math.max(OVERSCAN, el.clientHeight);
    // En bas, l'estimation suit la moyenne mesurée : le suivi recolle au bas quoi qu'il arrive au-dessus. Remonté,
    // elle reste celle du dernier rendu.
    const drifted = Math.abs(averageHeight(this.keys, this.heights) - current.estimate) > current.estimate / 20;
    if (this.pinned && drifted) {
      const estimate = averageHeight(this.keys, this.heights);
      const offsets = offsetsOf(this.keys, this.heights, estimate);
      const total = offsetAt(offsets, count);
      this.commitRange(rangeBetween(offsets, count, total - el.clientHeight - over, total, estimate), true);
      return;
    }
    const offsets = offsetsOf(this.keys, this.heights, current.estimate);
    const valid = current.start <= current.end && current.end < count;
    // Le haut de l'écran dans la liste, recalé sur le premier élément monté : le modèle et le DOM restent d'accord.
    // Pas de recalage sur un élément sans hauteur (pas encore dessiné) : sa position ne dit rien.
    const first = valid ? this.items.get(this.keys[current.start] as string) : undefined;
    const shift = first?.offsetHeight ? this.topOf(first, el.getBoundingClientRect().top) - list.offsetTop - offsetAt(offsets, current.start) : 0;
    const viewTop = el.scrollTop - list.offsetTop - shift;
    const viewBottom = viewTop + el.clientHeight;
    const total = offsetAt(offsets, count);
    const covers = (range: Range, margin: number) =>
      range.start <= range.end &&
      range.end < count &&
      offsetAt(offsets, range.start) <= Math.max(0, viewTop - margin) &&
      offsetAt(offsets, range.end + 1) >= Math.min(total, viewBottom + margin);
    // L'écran lui-même n'est pas couvert (défilement plus rapide que le montage) : rendu urgent. Sinon seule la marge
    // manque : elle se monte en transition, par tranches entre les images, sans figer le défilement (D-699).
    const covered = valid && covers(current, 0);
    // Les éléments montés, ou ceux qui attendent leur rendu, couvrent encore une demi-marge : rien à changer.
    if (valid && covers(current, over / 2)) return;
    if (covered && this.range.estimate === current.estimate && covers(this.range, over / 2)) return;
    const target = rangeBetween(offsets, count, viewTop - over, viewBottom + over, current.estimate);
    if (!covered) {
      // Écran sans éléments : d'abord l'écran seul, avec ce qui est déjà monté autour de lui ; la marge suit en
      // transition. Un défilement rapide (barre, Début, Page préc.) ne monte d'urgence qu'un écran, pas trois.
      const screen = rangeBetween(offsets, count, viewTop, viewBottom, current.estimate);
      const touches = valid && current.start <= screen.end + 1 && current.end >= screen.start - 1;
      const start = touches ? Math.min(screen.start, Math.max(current.start, target.start)) : screen.start;
      const end = touches ? Math.max(screen.end, Math.min(current.end, target.end)) : screen.end;
      this.commitRange({ start, end, estimate: current.estimate }, true);
    }
    this.commitRange(target, false);
  }

  /** Nouveaux éléments montés : urgent si l'écran en manque, sinon en transition (D-699). */
  private commitRange(next: Range, urgent: boolean) {
    // Déjà demandés : rien à faire, sauf s'ils attendent encore leur rendu et que l'écran en a besoin tout de suite.
    if (sameRange(next, this.range) && (!urgent || sameRange(next, this.rendered))) return;
    this.range = next;
    const state = { owner: this, range: next };
    if (urgent) this.setRange(state);
    else startTransition(() => this.setRange(state));
  }

  private remember() {
    const el = this.scroller;
    if (!this.scrollKey || !el) return;
    const anchor = this.anchor && this.items.has(this.anchor.key) ? this.anchor : null;
    positions.set(this.scrollKey, {
      pinned: this.pinned,
      key: anchor?.key,
      offset: anchor ? el.scrollTop - anchor.top : 0,
      top: el.scrollTop,
    });
  }

  private ensureObserver() {
    if (!this.observer && typeof ResizeObserver !== "undefined") this.observer = new ResizeObserver(this.onResize);
    return this.observer;
  }

  /** Référence de chaque élément monté : mesuré tant qu'il est à l'écran ou à ses abords. */
  readonly observe = (item: HTMLDivElement) => {
    const key = item.dataset.transcriptItem as string;
    this.items.set(key, item);
    this.ensureObserver()?.observe(item);
    return () => {
      this.observer?.unobserve(item);
      if (this.items.get(key) === item) this.items.delete(key);
    };
  };

  /** Ouverture d'une conversation : la position gardée pour elle, sinon le bas (D-397). */
  mount() {
    const el = this.scroller;
    if (!el) return undefined;
    const saved = this.scrollKey ? positions.get(this.scrollKey) : undefined;
    if (saved && !saved.pinned) {
      this.pinned = false;
      const item = saved.key ? this.items.get(saved.key) : undefined;
      const top = item ? this.topOf(item, el.getBoundingClientRect().top) : undefined;
      el.scrollTop = top === undefined ? saved.top : top + saved.offset;
      this.lastTop = el.scrollTop;
      if (item && top !== undefined) this.anchor = { key: saved.key as string, top };
      else this.captureAnchor();
    } else {
      this.pinned = true;
      this.toBottom();
    }
    this.setUnseen(false);
    const observer = this.ensureObserver();
    observer?.observe(el);
    for (const item of this.items.values()) observer?.observe(item);
    // La position est gardée à chaque défilement et à chaque hauteur compensée : en quittant la conversation (autre
    // page, autre conversation), elle est déjà à jour. La relire ici lirait la zone déjà passée à une autre.
    return () => {
      observer?.disconnect();
      this.observer = null;
      this.reportScrollbar?.(0);
    };
  }

  /** Envoi de l'utilisateur : retour en bas, même s'il avait remonté. Pas à l'ouverture : la position gardée prime. */
  follow(key: string | number | undefined) {
    // Comparé à la valeur vue : un effet rejoué sans changement (React en mode strict) n'est pas un envoi.
    if (this.followSeen && Object.is(key, this.followKey)) return;
    const first = !this.followSeen;
    this.followSeen = true;
    this.followKey = key;
    if (first) return;
    this.goal = null;
    this.toggled = null;
    this.pinned = true;
    this.setReading({ unseen: false, away: false });
    this.toBottom();
    this.remember();
  }

  /** Après chaque rendu : nouvel élément signalé si l'on a remonté, lecture gardée, éléments montés à jour. */
  afterRender() {
    const count = this.keys.length;
    const last = this.keys[count - 1];
    const previous = this.previous;
    this.previous = { count, last };
    if (previous && count > previous.count && last !== previous.last && !this.pinned) this.setUnseen(true);
    // Un voisin monté ou démonté change le pas d'un élément sans changer sa boîte : aucun ResizeObserver ne le dit.
    // La mesure prise ici, le ResizeObserver ne verra plus rien changer : la fin qui grandit se signale d'ici aussi.
    if (this.measure().lastGrew && !this.pinned) this.setUnseen(true);
    this.settle();
    if (previous && count > previous.count && last !== previous.last && this.pinned) this.enter(last);
    if (!this.pinned && !this.anchor) {
      // Élément de tête trouvé après un saut au-delà des éléments montés : la position gardée le nomme aussitôt.
      this.captureAnchor();
      this.remember();
    }
    this.updateRange();
    this.updateReading();
  }

  /** Un message envoyé monte de la saisie à sa place. La bulle seule bouge : les hauteurs mesurées restent justes. */
  private enter(key: string | undefined) {
    const body = key === undefined ? null : this.items.get(key)?.querySelector<HTMLElement>('[data-role="user"] [data-message-body]');
    const from = takeDeparture();
    if (!body || calm() || typeof body.animate !== "function") return;
    // Il vient de la saisie ou de la file : il part de là. Sinon, il monte de quelques pixels.
    const to = from && body.getBoundingClientRect();
    if (from && to)
      body.animate([{ opacity: 0.55, transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,.9,.25,1)" });
    else body.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.22,1,.3,1)" });
  }

  /**
   * Tout changement de hauteur (fragment de réponse, outil, image chargée, groupe déplié, largeur) : suivre si l'on
   * est en bas, sinon garder l'élément lu en place et signaler ce qui grandit à la fin du fil.
   */
  private readonly onResize = (entries: ResizeObserverEntry[]) => {
    const el = this.scroller;
    if (!el) return;
    let zoneResized = false;
    let itemResized = false;
    for (const entry of entries) {
      if (entry.target !== el) itemResized = true;
      else {
        zoneResized = true;
        this.reportScrollbar?.(el.offsetWidth - el.clientWidth);
      }
    }
    const { changed, lastGrew } = itemResized ? this.measure() : { changed: false, lastGrew: false };
    if (!changed && !zoneResized) return;
    this.settle();
    if (lastGrew && !this.pinned) this.setUnseen(true);
    // Rendu à la tâche suivante : monter des éléments pendant la boucle du ResizeObserver la ferait déborder.
    this.updateRange();
    this.updateReading();
  };

  /**
   * Pas de chaque élément monté : de son haut au haut de ce qui le suit. Les marges de deux éléments voisins fusionnent
   * comme dans un flux ordinaire (deux bulles : 28 px, pas 16 + 28) ; le pas les compte, pour que les écarts des
   * éléments non montés restent justes (D-699). Le dernier élément compte sa seule boîte.
   */
  private measure(): { changed: boolean; lastGrew: boolean } {
    const list = this.list;
    // Liste sans hauteur : zone cachée, pas encore dessinée ou sans mise en page (onglet masqué, jsdom). Toutes les
    // positions valent 0, elles ne disent rien.
    if (!list?.offsetHeight) return { changed: false, lastGrew: false };
    const last = this.keys[this.keys.length - 1];
    let changed = false;
    let lastGrew = false;
    const record = (key: string, height: number) => {
      const before = this.heights.get(key);
      if (before !== undefined && Math.abs(before - height) < 0.5) return;
      this.heights.set(key, height);
      changed = true;
      if (key === last && before !== undefined && height > before) lastGrew = true;
    };
    let previous: { key: string; top: number; item: HTMLElement } | null = null;
    for (const child of list.children) {
      const top = child.getBoundingClientRect().top;
      if (previous) record(previous.key, Math.max(0, top - previous.top));
      const key = (child as HTMLElement).dataset.transcriptItem;
      previous = key === undefined ? null : { key, top, item: child as HTMLElement };
    }
    if (previous) record(previous.key, previous.item.getBoundingClientRect().height);
    return { changed, lastGrew };
  }

  readonly onScroll = () => {
    const el = this.scroller;
    if (!el) return;
    const movedUp = el.scrollTop < this.lastTop - 1;
    this.lastTop = el.scrollTop;
    if (this.goal) {
      // En route vers un message : ni suivi, ni ancrage. Un geste de l'utilisateur l'abandonne.
      this.updateRange();
      this.updateReading();
      return;
    }
    if (el.scrollHeight - el.scrollTop - el.clientHeight < stickDistance(el.clientHeight)) {
      // Revenu en bas (ou resté en bas) : le suivi reprend.
      this.pinned = true;
      this.setUnseen(false);
    } else if (movedUp && this.byUser()) {
      // Remonté par l'utilisateur : le relevé reste sur ce qu'il lit. Un défilement fait par le navigateur seul
      // (contenu qui se charge ou se replie, panneau qui s'ouvre) ne décroche pas le suivi (D-397).
      this.pinned = false;
    } else if (this.pinned) {
      // Le navigateur a déplacé la vue alors qu'on suivait : on revient en bas.
      this.toBottom();
    }
    this.captureAnchor();
    this.updateRange();
    this.updateReading();
    this.remember();
  };

  readonly markInput = () => {
    this.lastInput = performance.now();
    if (this.goal) this.reachGoal(true);
  };

  /** Un geste sur un bouton qui ouvre ou ferme : sa place est notée. Pas pour le travail en cours, qui se suit en bas. */
  private noteToggle(target: EventTarget) {
    const el = this.scroller;
    const button = target instanceof Element ? target.closest<HTMLElement>("[aria-expanded]") : null;
    const item = button?.closest<HTMLElement>("[data-transcript-item]");
    const key = item?.dataset.transcriptItem;
    this.toggled =
      el && button && item && key !== undefined && !button.closest("[data-running]") ? { key, top: this.topOf(item, el.getBoundingClientRect().top), at: performance.now() } : null;
  }

  /** Un clic ou une touche dans un élément (groupe qui se déplie) : cet élément reste en place, pas celui du dessus. */
  private anchorOn(target: EventTarget) {
    const el = this.scroller;
    if (this.pinned || !el || !(target instanceof Element)) return;
    const item = target.closest<HTMLElement>("[data-transcript-item]");
    const key = item?.dataset.transcriptItem;
    if (item && key !== undefined && this.items.get(key) === item) this.anchor = { key, top: this.topOf(item, el.getBoundingClientRect().top) };
  }

  readonly onPointerDown = (event: PointerEvent) => {
    this.pointerDown = true;
    this.markInput();
    this.anchorOn(event.target);
  };

  readonly onPointerUp = (event: PointerEvent) => {
    this.pointerDown = false;
    this.markInput();
    this.noteToggle(event.target);
  };

  readonly onPointerCancel = () => {
    this.pointerDown = false;
  };

  readonly onKeyDown = (event: KeyboardEvent) => {
    this.markInput();
    this.anchorOn(event.target);
    if (event.key === "Enter" || event.key === " ") this.noteToggle(event.target);
    // Dans une `ChatPage`, la page entière écoute Alt + flèches ; seul, le relevé s'en charge.
    if (!event.defaultPrevented && event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && (event.key === "ArrowUp" || event.key === "ArrowDown") && this.step(event.key === "ArrowUp" ? -1 : 1))
      event.preventDefault();
  };

  readonly showNew = () => {
    this.goal = null;
    this.toggled = null;
    this.pinned = true;
    this.setReading({ unseen: false, away: false });
    this.toBottom();
    this.updateRange();
    // Le bouton disparaît : le focus reste dans la conversation.
    this.scroller?.focus({ preventScroll: true });
  };

  readonly setScroller = (el: HTMLElement | null) => {
    this.scroller = el;
  };

  readonly setList = (el: HTMLDivElement | null) => {
    this.list = el;
  };

  /** Fil, rapport de la barre de défilement et états React du dernier rendu. */
  update(
    keys: readonly string[],
    rendered: Range,
    reportScrollbar: ((width: number) => void) | null,
    setRange: (state: RangeState) => void,
    marks: readonly number[],
  ) {
    this.keys = keys;
    this.rendered = rendered;
    this.reportScrollbar = reportScrollbar;
    this.setRange = setRange;
    this.marks = marks;
  }

  handlers() {
    const { observe, setScroller, setList, onScroll, markInput, onKeyDown, onPointerDown, onPointerUp, onPointerCancel, showNew, toMark, step, subscribe, getReading } = this;
    return { observe, setScroller, setList, onScroll, markInput, onKeyDown, onPointerDown, onPointerUp, onPointerCancel, showNew, toMark, step, subscribe, getReading };
  }
}

/** Relevé d'une conversation : son moteur, ses hauteurs, ses éléments montés à l'ouverture et ses gestionnaires. */
function openView(scrollKey: string | undefined, keys: readonly string[]) {
  const heights = measuresOf(scrollKey);
  const opening = openingRange(keys, heights, scrollKey ? positions.get(scrollKey) : undefined);
  const engine = new TranscriptEngine(scrollKey, heights, opening);
  return { scrollKey, engine, heights, opening, ...engine.handlers() };
}

const NO_RANGE: RangeState = { owner: null, range: { start: 0, end: -1, estimate: ESTIMATED_HEIGHT } };

const NO_MARKS: readonly TranscriptMark[] = [];

function ChatTranscriptView({ children, label, followKey, scrollKey, announce, empty, context, contextDetail, marks = NO_MARKS, isWorking = false }: ChatTranscriptProps): ReactNode {
  const m = useMessages();
  /** Dans une `ChatPage` : la largeur de la barre de défilement, pour aligner le pied sur la colonne (D-647). */
  const reportScrollbar = useContext(ChatScrollbarContext);
  const registerStep = useContext(ChatMarksContext);
  const nodes = Children.toArray(children);
  const keys = nodes.map((node, i) => (isValidElement(node) && node.key !== null ? String(node.key) : `#${i}`));
  const count = keys.length;
  const isEmpty = count === 0;
  const [opened, setOpened] = useState(() => openView(scrollKey, keys));
  const [rangeState, setRangeState] = useState(NO_RANGE);
  // Une autre conversation : son moteur, sa position gardée et ses hauteurs, sans remonter la zone (D-397, D-697).
  let view = opened;
  if (opened.scrollKey !== scrollKey) {
    view = openView(scrollKey, keys);
    setOpened(view);
  }
  const { engine, heights, observe, setScroller, setList, onScroll, markInput, onKeyDown, onPointerDown, onPointerUp, onPointerCancel, showNew, toMark, step, subscribe, getReading } = view;
  const indexes = markIndexes(marks, keys);
  const range = rangeState.owner === engine ? rangeState.range : view.opening;

  useLayoutEffect(() => engine.update(keys, range, reportScrollbar ?? null, setRangeState, indexes));
  useLayoutEffect(() => engine.mount(), [engine]);
  useLayoutEffect(() => engine.follow(followKey), [engine, followKey]);
  useLayoutEffect(() => engine.afterRender());
  useEffect(() => {
    registerStep?.(step);
    return () => registerStep?.(null);
  }, [registerStep, step]);

  const offsets = offsetsOf(keys, heights, range.estimate);
  const start = Math.max(0, Math.min(range.start, count - 1));
  const end = Math.max(start, Math.min(range.end, count - 1));
  const item = (i: number) => (
    // Élément sans contexte de formatage propre : ses marges fusionnent avec celles de ses voisins, comme avant la
    // virtualisation (D-699).
    <div key={keys[i]} ref={observe} data-transcript-item={keys[i]}>
      {nodes[i]}
    </div>
  );
  const shown: ReactNode[] = [];
  if (!isEmpty) {
    shown.push(<div key="~avant" aria-hidden="true" style={{ height: offsetAt(offsets, start) }} />);
    for (let i = start; i <= end; i++) shown.push(item(i));
    if (end < count - 1) {
      shown.push(<div key="~entre" aria-hidden="true" style={{ height: offsetAt(offsets, count - 1) - offsetAt(offsets, end + 1) }} />);
      shown.push(item(count - 1));
    }
  }

  return (
    <div className="@container relative flex h-full min-h-0 flex-col font-sans text-fg">
      <section
        ref={setScroller}
        aria-label={label ?? m.transcriptLabel}
        // Zone défilante : atteinte au clavier pour défiler avec les flèches.
        tabIndex={0}
        onScroll={onScroll}
        onWheel={markInput}
        onTouchMove={markInput}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        data-transcript=""
        className={cx(
          // relative : la zone qui défile est le bloc de référence des éléments en position absolue du relevé (textes
          // pour lecteur d’écran, `sr-only`). Sans cela, ils se placent hors d’elle et allongent la page entière, qui
          // défile alors avec la saisie (D-387). L'ancrage du navigateur est coupé : seul le relevé décide (D-697).
          "socle-focus-scroll relative min-h-0 flex-1 overflow-auto overscroll-contain px-7 pt-5 pb-6 [overflow-anchor:none] @max-[480px]:px-4",
          nativeInsetFocusRing,
        )}
      >
        <div className={cx("mx-auto max-w-[720px] [overflow-wrap:anywhere]", isEmpty && "flex min-h-full flex-col justify-center")}>
          {context && !isEmpty && <ContextLine text={context} detail={contextDetail} />}
          {isEmpty ? empty : <div ref={setList}>{shown}</div>}
        </div>
      </section>
      {indexes.length > 0 && <MarkRail marks={marks} subscribe={subscribe} getReading={getReading} onGo={toMark} />}
      <ToBottom subscribe={subscribe} getReading={getReading} isWorking={isWorking} onPress={showNew} />
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </div>
    </div>
  );
}

type ReadingStore = { subscribe: (reader: () => void) => () => void; getReading: () => Reading };

/** Traits montés au repos : ceux que la hauteur du relevé montre, autour de l'endroit lu. */
const RAIL_MARKS = 40;

/**
 * Un trait par message de l'utilisateur, à gauche ; l'endroit lu en foncé. Le survol et le focus ouvrent la liste (D-747).
 * Au repos, seuls les traits visibles sont montés, sans leur texte : un long fil ne pèse pas plus qu'un court.
 */
const MarkRail = memo(function MarkRail({ marks, subscribe, getReading, onGo }: ReadingStore & { marks: readonly TranscriptMark[]; onGo: (mark: number) => void }) {
  const m = useMessages();
  const { mark: current } = useSyncExternalStore(subscribe, getReading, () => AT_BOTTOM);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rail = useRef<HTMLOListElement>(null);
  const open = hovered || focused;
  const first = open ? 0 : Math.max(0, Math.min(current - RAIL_MARKS / 2, marks.length - RAIL_MARKS));
  const shown = open ? marks : marks.slice(first, first + RAIL_MARKS);
  const tabbable = Math.max(0, current);
  const long = marks.length > RAIL_MARKS;
  // Plus de messages que de place : l'endroit lu est au milieu, au repos et à l'ouverture ; ouverte, la liste ne bouge plus.
  const atOpen = useRef(false);
  useLayoutEffect(() => {
    const el = rail.current;
    const line = el?.children[current - first] as HTMLElement | undefined;
    const settled = open && atOpen.current;
    atOpen.current = open;
    if (!el || !line || settled) return;
    el.scrollTop = line.offsetTop - el.clientHeight / 2;
  }, [current, first, open]);
  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    const next = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (at < 0 || next === undefined) return;
    event.preventDefault();
    buttons[next]?.focus();
  };
  return (
    <nav aria-label={m.transcriptMarks} className="pointer-events-none absolute inset-y-0 left-0 z-[5] flex items-center @max-[480px]:hidden">
      <ol
        ref={rail}
        data-transcript-marks=""
        data-open={open || undefined}
        data-long={long || undefined}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        // Au clavier seulement : après un clic, la liste se ferme quand la souris la quitte.
        onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setFocused(false)}
        onKeyDown={onKeyDown}
        className="socle-marks socle-box pointer-events-auto relative ms-1 my-0 max-h-[80%] list-none"
      >
        {shown.map((mark, at) => {
          const i = first + at;
          return (
            <li key={mark.key}>
              <button
                type="button"
                aria-label={mark.label}
                aria-current={i === current ? "true" : undefined}
                tabIndex={i === tabbable ? 0 : -1}
                onClick={() => onGo(i)}
                className={cx(
                  "socle-btn socle-mark socle-box flex w-full cursor-default items-center gap-[11px] rounded-[6px] px-2 text-md text-fg-2 hover:text-fg aria-[current]:font-medium aria-[current]:text-fg",
                  "outline-focus focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-solid",
                )}
              >
                {open && <span className="min-w-0 truncate">{mark.label}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

/** « Revenir en bas », dans la marge de droite : il ne couvre pas le texte. Les neuf carrés disent que l'agent travaille (D-748). */
const ToBottom = memo(function ToBottom({ subscribe, getReading, isWorking, onPress }: ReadingStore & { isWorking: boolean; onPress: () => void }) {
  const m = useMessages();
  const { away, unseen } = useSyncExternalStore(subscribe, getReading, () => AT_BOTTOM);
  if (!away) return null;
  return (
    <span className="absolute right-[calc(var(--chat-scrollbar,0px)+5px)] bottom-2.5 z-[4]">
      <Tooltip content={unseen ? m.transcriptNewMessages : m.transcriptToBottom} placement="start">
        <RACButton
          aria-label={unseen ? m.transcriptNewMessages : m.transcriptToBottom}
          aria-describedby=""
          onPress={onPress}
          data-unseen={unseen || undefined}
          className={cx(
            buttonReset,
            "socle-swap grid size-7 cursor-default place-items-center rounded-[7px] border border-line-strong bg-surface-raised text-fg shadow-md data-hovered:bg-soft",
            unseen && !isWorking && "text-accent-text",
            focusRing,
          )}
        >
          {isWorking ? <WorkSquares /> : <ArrowDown size={16} />}
        </RACButton>
      </Tooltip>
    </span>
  );
});

/** Ligne de contexte centrée ; avec un détail, focusable pour montrer l'info-bulle au clavier (D-382, comme BadgeDot). */
function ContextLine({ text, detail }: { text: string; detail?: string | undefined }) {
  return (
    <p data-transcript-context="" className="m-0 mb-1 text-center text-sm text-fg-2">
      {detail ? (
        <Tooltip content={detail} placement="bottom">
          <Focusable>
            <span
              tabIndex={0}
              className="cursor-default rounded-sm px-1 outline-none focus-visible:outline-1 focus-visible:outline-solid outline-focus focus-visible:-outline-offset-1"
            >
              {text}
            </span>
          </Focusable>
        </Tooltip>
      ) : (
        text
      )}
    </p>
  );
}

/** Relevé d'une conversation avec un agent (D-375, D-697, D-747). */
export const ChatTranscript: MemoExoticComponent<(props: ChatTranscriptProps) => ReactNode> = memo(ChatTranscriptView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ChatTranscript.displayName = "ChatTranscript";
MarkRail.displayName = "ChatTranscript.MarkRail";
ToBottom.displayName = "ChatTranscript.ToBottom";
