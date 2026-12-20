/*
 * Relevé d'une conversation avec un agent. Spec : ChatTranscript.spec.md. Décisions : D-375, D-697.
 * Comportement repris du relevé des apps de référence : colonne de 760 px, collé en bas à moins de 100 px,
 * recollé à chaque envoi ; « Nouveaux messages » et l'annonce de fin de réponse sont nouveaux (Chat-v1, Q10 A).
 * Relevé virtualisé comme celui de T3 Code (D-697) : tout le fil est donné, seuls les éléments à l'écran et à ses
 * abords sont montés, le dernier l'est toujours. Les hauteurs mesurées sont gardées par conversation ; un élément qui
 * change de hauteur au-dessus de la lecture est compensé, la lecture ne saute pas.
 */
import { Children, isValidElement, startTransition, useContext, useLayoutEffect, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Focusable } from "react-aria-components/Focusable";
import { Tooltip } from "../Tooltip/Tooltip";
import { ArrowDown } from "../../icons";
import { ChatScrollbarContext } from "../../lib/chatScrollbar";
import { buttonReset, cx, focusRing, nativeInsetFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";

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
  private setUnseen: (unseen: boolean) => void = () => {};

  /** Éléments montés au dernier rendu ; `range` est le dernier choix, qui peut attendre son rendu (D-699). */
  private rendered: Range;

  constructor(
    readonly scrollKey: string | undefined,
    readonly heights: Map<string, number>,
    public range: Range,
  ) {
    this.rendered = range;
  }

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
    this.pinned = true;
    this.setUnseen(false);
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
    if (!this.pinned && !this.anchor) {
      // Élément de tête trouvé après un saut au-delà des éléments montés : la position gardée le nomme aussitôt.
      this.captureAnchor();
      this.remember();
    }
    this.updateRange();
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
    this.remember();
  };

  readonly markInput = () => {
    this.lastInput = performance.now();
  };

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

  readonly onPointerUp = () => {
    this.pointerDown = false;
    this.markInput();
  };

  readonly onPointerCancel = () => {
    this.pointerDown = false;
  };

  readonly onKeyDown = (event: KeyboardEvent) => {
    this.markInput();
    this.anchorOn(event.target);
  };

  readonly showNew = () => {
    this.pinned = true;
    this.setUnseen(false);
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
    setUnseen: (unseen: boolean) => void,
  ) {
    this.keys = keys;
    this.rendered = rendered;
    this.reportScrollbar = reportScrollbar;
    this.setRange = setRange;
    this.setUnseen = setUnseen;
  }

  handlers() {
    const { observe, setScroller, setList, onScroll, markInput, onKeyDown, onPointerDown, onPointerUp, onPointerCancel, showNew } = this;
    return { observe, setScroller, setList, onScroll, markInput, onKeyDown, onPointerDown, onPointerUp, onPointerCancel, showNew };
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

export function ChatTranscript({ children, label, followKey, scrollKey, announce, empty, context, contextDetail }: ChatTranscriptProps) {
  const m = useMessages();
  /** Dans une `ChatPage` : la largeur de la barre de défilement, pour aligner le pied sur la colonne (D-647). */
  const reportScrollbar = useContext(ChatScrollbarContext);
  const nodes = Children.toArray(children);
  const keys = nodes.map((node, i) => (isValidElement(node) && node.key !== null ? String(node.key) : `#${i}`));
  const count = keys.length;
  const isEmpty = count === 0;
  const [opened, setOpened] = useState(() => openView(scrollKey, keys));
  const [rangeState, setRangeState] = useState(NO_RANGE);
  const [unseen, setUnseen] = useState(false);
  // Une autre conversation : son moteur, sa position gardée et ses hauteurs, sans remonter la zone (D-397, D-697).
  let view = opened;
  if (opened.scrollKey !== scrollKey) {
    view = openView(scrollKey, keys);
    setOpened(view);
    setUnseen(false);
  }
  const { engine, heights, observe, setScroller, setList, onScroll, markInput, onKeyDown, onPointerDown, onPointerUp, onPointerCancel, showNew } = view;
  const range = rangeState.owner === engine ? rangeState.range : view.opening;

  useLayoutEffect(() => engine.update(keys, range, reportScrollbar ?? null, setRangeState, setUnseen));
  useLayoutEffect(() => engine.mount(), [engine]);
  useLayoutEffect(() => engine.follow(followKey), [engine, followKey]);
  useLayoutEffect(() => engine.afterRender());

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
    <div className="relative flex h-full min-h-0 flex-col font-sans text-fg">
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
          "socle-focus-scroll relative min-h-0 flex-1 overflow-auto overscroll-contain px-4 pt-3 pb-4 [overflow-anchor:none]",
          nativeInsetFocusRing,
        )}
      >
        <div className={cx("mx-auto max-w-[760px] [overflow-wrap:anywhere]", isEmpty && "flex min-h-full flex-col justify-center")}>
          {context && !isEmpty && <ContextLine text={context} detail={contextDetail} />}
          {isEmpty ? empty : <div ref={setList}>{shown}</div>}
        </div>
      </section>
      {unseen && (
        <RACButton
          onPress={showNew}
          className={cx(
            buttonReset,
            "absolute bottom-3 left-1/2 inline-flex h-7 -translate-x-1/2 cursor-default items-center gap-1.5 rounded-full border border-line bg-surface-raised px-3 text-sm font-medium text-fg shadow-md",
            "data-hovered:bg-hover",
            focusRing,
          )}
        >
          {m.transcriptNewMessages}
          <ArrowDown size={14} />
        </RACButton>
      )}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </div>
    </div>
  );
}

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

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ChatTranscript.displayName = "ChatTranscript";
