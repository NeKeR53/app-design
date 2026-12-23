/*
 * Suivi et montage des phrases d'une réunion (D-859).
 * - Seules les phrases de l'écran et de ses abords sont montées ; les hauteurs mesurées sont gardées.
 * - En direct, la vue colle à la fin. Tout geste vers le haut l'emporte, même pendant le glissement automatique.
 * - Remonté, la première phrase lue reste à sa place, quoi qu'il change autour d'elle.
 * Le DOM se lit dans les effets et les gestionnaires, jamais pendant le rendu.
 */
import type { KeyboardEvent, PointerEvent, WheelEvent } from "react";
import type { MeetingPassage } from "./meeting";

/** Marge montée au-dessus et au-dessous de l'écran. */
const OVER = 600;
/** Hauteur supposée d'une phrase, avant toute mesure. */
const GUESS = 56;
/** Phrases montées avant toute mesure. */
const FIRST = 24;
/** En descendant, le suivi reprend à cette distance de la fin. */
const NEAR = 60;

export interface FollowView {
  start: number;
  end: number;
  /** Hauteurs des phrases non montées, avant et après. */
  before: number;
  after: number;
  /** En direct, la vue ne suit plus : l'utilisateur lit plus haut. */
  isAway: boolean;
  /** Phrases arrivées depuis. */
  fresh: number;
}

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export class FollowEngine {
  private scroller: HTMLElement | null = null;
  private list: HTMLElement | null = null;
  private observer: ResizeObserver | null = null;
  private passages: readonly MeetingPassage[] = [];
  private readonly heights = new Map<string, number>();
  private guess = GUESS;
  private follows: boolean;
  private pinned: boolean;
  private lastTop = 0;
  private lastId: string | undefined;
  /** Première phrase lue, et l'écart de son haut au haut de l'écran. */
  private anchor: { id: string; at: number; offset: number } | null = null;
  private seen: string | null = null;
  private held: string | null = null;
  private resume = false;
  private glideUntil = 0;
  private started = false;
  private pending: ReturnType<typeof setTimeout> | undefined;
  private view: FollowView;
  private readonly readers = new Set<() => void>();

  constructor(count: number, follows: boolean) {
    this.follows = follows;
    this.pinned = follows;
    const start = follows ? Math.max(0, count - FIRST) : 0;
    const end = follows ? count - 1 : Math.min(count, FIRST) - 1;
    this.view = { start, end, before: start * GUESS, after: (count - 1 - end) * GUESS, isAway: false, fresh: 0 };
  }

  readonly subscribe = (reader: () => void) => {
    this.readers.add(reader);
    return () => {
      this.readers.delete(reader);
    };
  };
  readonly getView = () => this.view;

  private show(next: FollowView) {
    const now = this.view;
    const same = (a: number, b: number) => Math.abs(a - b) < 0.5;
    if (now.start === next.start && now.end === next.end && same(now.before, next.before) && same(now.after, next.after) && now.isAway === next.isAway && now.fresh === next.fresh) return;
    this.view = next;
    for (const reader of this.readers) reader();
  }

  readonly mount = (scroller: HTMLElement, list: HTMLElement) => {
    this.scroller = scroller;
    this.list = list;
    const observer = new ResizeObserver(() => {
      this.settle(false);
      // Monter des phrases pendant la boucle de l'observateur la ferait déborder.
      clearTimeout(this.pending);
      this.pending = setTimeout(() => this.updateRange(), 0);
    });
    observer.observe(scroller);
    observer.observe(list);
    this.observer = observer;
    return () => {
      observer.disconnect();
      clearTimeout(this.pending);
      this.observer = null;
    };
  };

  /** Après chaque rendu : hauteurs, place de la lecture, phrases montées. */
  readonly sync = (passages: readonly MeetingPassage[], follows: boolean) => {
    this.passages = passages;
    const last = passages[passages.length - 1]?.id;
    const isNew = this.started && this.lastId !== undefined && last !== this.lastId;
    this.lastId = last;
    if (follows !== this.follows) {
      this.follows = follows;
      // La réunion finit : la lecture reste où elle est.
      if (!follows) {
        if (this.pinned) this.capture();
        this.pinned = false;
        this.resume = false;
        this.seen = null;
      }
    }
    this.settle(isNew);
    if (isNew && this.pinned && !calm()) this.rise(last);
    if (!this.started) {
      this.started = true;
      if (!this.pinned) this.capture();
    }
    this.updateRange();
  };

  private rowOf(id: string | undefined) {
    if (id === undefined || !this.list) return undefined;
    for (const row of this.list.children) if ((row as HTMLElement).dataset.passage === id) return row as HTMLElement;
    return undefined;
  }

  private rise(id: string | undefined) {
    this.rowOf(id)?.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: "cubic-bezier(.22,1,.3,1)" });
  }

  private measure() {
    const list = this.list;
    if (!list?.offsetHeight) return;
    let sum = 0;
    let count = 0;
    for (const row of list.children) {
      const id = (row as HTMLElement).dataset.passage;
      if (id === undefined) continue;
      const height = row.getBoundingClientRect().height;
      this.heights.set(id, height);
      sum += height;
      count += 1;
    }
    // Remonté, l'estimation ne change pas : la place des phrases non montées reste la même.
    if (count && (this.pinned || !this.started)) {
      const next = Math.round(sum / count);
      if (Math.abs(next - this.guess) > this.guess / 10 && performance.now() > this.glideUntil) this.guess = next;
    }
  }

  private offsets(): Float64Array {
    const all = new Float64Array(this.passages.length + 1);
    this.passages.forEach((passage, i) => {
      all[i + 1] = (all[i] ?? 0) + (this.heights.get(passage.id) ?? this.guess);
    });
    return all;
  }

  private indexAt(offsets: Float64Array, y: number) {
    let low = 0;
    let high = Math.max(0, this.passages.length - 1);
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if ((offsets[mid] ?? 0) <= y) low = mid;
      else high = mid - 1;
    }
    return low;
  }

  /** Rang de la phrase lue. Remplacée (voix séparées), c'est celle dite au même moment. */
  private anchorIndex() {
    const { anchor, passages } = this;
    if (!anchor) return -1;
    const exact = passages.findIndex((passage) => passage.id === anchor.id);
    if (exact >= 0) return exact;
    const later = passages.findIndex((passage) => passage.startMs >= anchor.at);
    return later >= 0 ? later : passages.length - 1;
  }

  private listTop() {
    const { scroller, list } = this;
    return scroller && list ? list.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop : 0;
  }

  private capture() {
    const { scroller, list } = this;
    if (!scroller || !list || !this.passages.length) return;
    const top = scroller.getBoundingClientRect().top;
    for (const row of list.children) {
      const id = (row as HTMLElement).dataset.passage;
      const box = row.getBoundingClientRect();
      if (id === undefined || box.bottom <= top) continue;
      if (box.top >= top + scroller.clientHeight) break;
      const at = this.passages.find((passage) => passage.id === id)?.startMs ?? 0;
      this.anchor = { id, at, offset: box.top - top };
      return;
    }
    // Défilement plus rapide que le montage : la place vient des hauteurs gardées.
    const offsets = this.offsets();
    const y = scroller.scrollTop - this.listTop();
    const index = this.indexAt(offsets, y);
    const passage = this.passages[index];
    if (passage) this.anchor = { id: passage.id, at: passage.startMs, offset: (offsets[index] ?? 0) - y };
  }

  private jump(top: number) {
    const el = this.scroller;
    if (!el || Math.abs(el.scrollTop - top) < 0.5) return;
    el.scrollTop = top;
    this.lastTop = el.scrollTop;
  }

  private toEnd(smooth: boolean) {
    const el = this.scroller;
    if (!el) return;
    const top = el.scrollHeight - el.clientHeight;
    const left = top - el.scrollTop;
    if (left < 1) return;
    const gliding = performance.now() < this.glideUntil;
    if ((smooth || gliding) && left < OVER / 2 && !calm() && !document.hidden) {
      this.glideUntil = performance.now() + 500;
      el.scrollTo({ top, behavior: "smooth" });
    } else this.jump(top);
  }

  /** En suivi, la fin ; sinon la phrase lue reste où elle est. */
  private settle(isNew: boolean) {
    this.measure();
    const el = this.scroller;
    // Un défilement dont l'événement n'est pas encore arrivé (focus, clic) : c'est lui qui dit où l'on lit.
    if (el && this.started && performance.now() > this.glideUntil && Math.abs(el.scrollTop - this.lastTop) > 1) {
      if (!this.pinned) this.capture();
      else if (el.scrollTop < this.lastTop && el.scrollHeight - el.clientHeight - el.scrollTop > NEAR) this.leave();
      this.lastTop = el.scrollTop;
    }
    if (this.pinned) {
      this.toEnd(isNew);
      return;
    }
    const { anchor } = this;
    if (!el || !anchor) return;
    const row = this.rowOf(anchor.id);
    if (row) this.jump(el.scrollTop + row.getBoundingClientRect().top - el.getBoundingClientRect().top - anchor.offset);
    else {
      const index = this.anchorIndex();
      const passage = this.passages[index];
      if (!passage) return;
      this.jump(this.listTop() + (this.offsets()[index] ?? 0) - anchor.offset);
      this.anchor = { id: passage.id, at: passage.startMs, offset: anchor.offset };
    }
  }

  private updateRange() {
    const el = this.scroller;
    const count = this.passages.length;
    if (!el) return;
    const offsets = this.offsets();
    const total = offsets[count] ?? 0;
    const zone = el.clientHeight || 300;
    let top = total - zone;
    if (!this.pinned) {
      const index = this.anchorIndex();
      top = index < 0 ? 0 : (offsets[index] ?? 0) - (this.anchor?.offset ?? 0);
    }
    const now = this.view;
    const covers = now.end < count && (offsets[now.start] ?? 0) <= Math.max(0, top - OVER / 2) && (offsets[now.end + 1] ?? 0) >= Math.min(total, top + zone + OVER / 2);
    let start = covers ? now.start : this.indexAt(offsets, top - OVER);
    let end = this.pinned ? count - 1 : covers ? now.end : this.indexAt(offsets, top + zone + OVER);
    // Une fiche de nom ouverte garde sa phrase.
    const held = this.held === null ? -1 : this.passages.findIndex((passage) => passage.id === this.held);
    if (held >= 0) {
      start = Math.min(start, held);
      end = Math.max(end, held);
    }
    if (this.pinned && end - start > FIRST * 4) start = this.indexAt(offsets, top - OVER);
    const seen = this.seen === null ? -1 : this.passages.findIndex((passage) => passage.id === this.seen);
    const isAway = this.follows && !this.pinned && this.held === null;
    this.show({ start, end, before: offsets[start] ?? 0, after: total - (offsets[end + 1] ?? total), isAway, fresh: isAway && seen >= 0 ? count - 1 - seen : 0 });
  }

  private leave() {
    const el = this.scroller;
    if (!el || !this.pinned || el.scrollTop <= 0) return;
    // Le glissement en cours s'arrête net : la main l'emporte.
    if (performance.now() < this.glideUntil) el.scrollTo({ top: el.scrollTop, behavior: "instant" });
    this.glideUntil = 0;
    this.pinned = false;
    this.lastTop = el.scrollTop;
    this.seen = this.passages[this.passages.length - 1]?.id ?? null;
    this.capture();
    this.updateRange();
  }

  readonly onScroll = () => {
    const el = this.scroller;
    if (!el) return;
    const top = el.scrollTop;
    const left = el.scrollHeight - el.clientHeight - top;
    const up = top < this.lastTop - 1;
    const down = top > this.lastTop + 1;
    this.lastTop = top;
    if (this.follows && this.pinned && up && left > 4) this.leave();
    else if (this.follows && !this.pinned && this.held === null && down && left < NEAR) {
      this.pinned = true;
      this.seen = null;
    }
    if (!this.pinned) this.capture();
    this.updateRange();
  };

  readonly onWheel = (event: WheelEvent) => {
    if (event.deltaY < 0) this.leave();
  };
  readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Home" || (event.key === " " && event.shiftKey && event.target === this.scroller)) this.leave();
  };
  /** La barre de défilement : seule la zone elle-même reçoit ce geste. */
  readonly onPointerDown = (event: PointerEvent) => {
    const el = this.scroller;
    if (el && event.target === el && event.pointerType === "mouse" && event.nativeEvent.offsetX >= el.clientWidth) this.leave();
  };

  /** Fiche de nom ouverte : rien ne bouge dessous. Rend la reprise. */
  readonly hold = (id: string) => {
    this.held = id;
    this.resume = this.pinned;
    if (this.pinned) {
      if (performance.now() < this.glideUntil && this.scroller) this.scroller.scrollTo({ top: this.scroller.scrollTop, behavior: "instant" });
      this.glideUntil = 0;
      this.pinned = false;
      this.capture();
    }
    return () => {
      this.held = null;
      if (this.resume && this.follows) this.back();
      else this.updateRange();
      this.resume = false;
    };
  };

  /** « Revenir au direct ». */
  readonly back = () => {
    this.pinned = true;
    this.seen = null;
    this.settle(true);
    this.updateRange();
  };
  readonly focus = () => this.scroller?.focus({ preventScroll: true });
}
