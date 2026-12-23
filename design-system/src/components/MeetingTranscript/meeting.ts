/*
 * Une réunion, en données : ses phrases, ses voix, et qui a parlé quand (D-859).
 */
import { type Hue, hueOf } from "../../lib/hue";

/** `opening` : le son s'ouvre. `live` : en direct. `separating` : fini, les voix se séparent. `ready` : à lire. */
export type MeetingPhase = "opening" | "live" | "separating" | "ready";

/** Une phrase dite. Garder le même objet tant qu'elle ne change pas. */
export interface MeetingPassage {
  /** Ne change jamais, même quand la voix est reconnue ou nommée. */
  id: string;
  startMs: number;
  endMs: number;
  text: string;
  /** La voix, parmi `speakers`. `null` : pas encore reconnue. */
  speaker: string | null;
  /** Le son est là, le texte manque : « Pas transcrit ». */
  isMissing?: boolean;
}

/** Une voix de la réunion. */
export interface MeetingSpeaker {
  id: string;
  /** « Claire Fournier », ou « Locuteur 2 » tant qu'elle n'a pas de nom. */
  name: string;
  isNamed: boolean;
}

export interface MeetingAction {
  task: string;
  owner?: string;
  /** « ce soir », « jeudi, 8 h ». */
  due?: string;
}

export interface MeetingSummary {
  text: string;
  decisions: readonly string[];
  actions: readonly MeetingAction[];
}

/** L'extrait d'une voix, joué par l'app dans la fiche de nom. */
export interface MeetingSample {
  speaker: string;
  isPlaying: boolean;
  isPending?: boolean;
  durationMs?: number;
  /** Ce qu'on y entend. Défaut : la phrase d'où la fiche s'est ouverte. */
  text?: string;
}

export type Voices = ReadonlyMap<string, MeetingSpeaker>;

/** Ce qui fait une même voix : son nom si elle en a un, deux voix de même nom n'en font qu'une. */
export function voiceKey(passage: MeetingPassage | undefined, voices: Voices): string | null {
  const voice = passage?.speaker ? voices.get(passage.speaker) : undefined;
  if (!voice) return null;
  return voice.isNamed ? `n:${voice.name}` : `v:${voice.id}`;
}

/** Numéro d'une voix sans nom : celui de « Locuteur 2 ». */
export const voiceNumber = (name: string) => name.match(/\d+/)?.[0] ?? "?";

/** Un tour de parole dans le ruban, en part de la durée (0 à 1). */
export interface Turn {
  id: string;
  from: number;
  to: number;
  /** Sans teinte : voix sans nom, hachurée. */
  hue: Hue | null;
}

/** Traits au plus dans le ruban : au-delà, un trait ferait moins de quatre pixels dans une carte, et le ruban une trame. */
export const MAX_TURNS = 160;

/** Qui a parlé quand. Une longue réunion se lit par tranches : chacune prend la voix qui y parle le plus. */
export function turnsOf(passages: readonly MeetingPassage[], voices: Voices): Turn[] {
  let total = 0;
  for (const passage of passages) total = Math.max(total, passage.endMs);
  if (!total) return [];
  const step = total / MAX_TURNS;
  const hues = new Map<string, Hue | null>();
  const keys = passages.map((passage) => {
    const key = voiceKey(passage, voices) ?? "?";
    if (!hues.has(key)) hues.set(key, key.startsWith("n:") ? hueOf(key.slice(2)) : null);
    return key;
  });
  const merged: { id: string; key: string; from: number; to: number }[] = [];
  passages.forEach((passage, i) => {
    const key = keys[i] as string;
    const last = merged[merged.length - 1];
    if (last && last.key === key && passage.startMs - last.to <= step) last.to = Math.max(last.to, passage.endMs);
    else merged.push({ id: passage.id, key, from: passage.startMs, to: passage.endMs });
  });
  const share = (turns: typeof merged): Turn[] => turns.map(({ id, key, from, to }) => ({ id, from: from / total, to: to / total, hue: hues.get(key) ?? null }));
  if (merged.length <= MAX_TURNS) return share(merged);

  const slots: Map<string, number>[] = Array.from({ length: MAX_TURNS }, () => new Map());
  passages.forEach((passage, i) => {
    const key = keys[i] as string;
    for (let at = Math.floor(passage.startMs / step); at < MAX_TURNS && at * step < passage.endMs; at++) {
      const slot = slots[at];
      if (!slot) continue;
      const spoken = Math.min(passage.endMs, (at + 1) * step) - Math.max(passage.startMs, at * step);
      slot.set(key, (slot.get(key) ?? 0) + spoken);
    }
  });
  const grouped: typeof merged = [];
  slots.forEach((slot, at) => {
    let key = "";
    let most = 0;
    for (const [voice, spoken] of slot) if (spoken > most) [key, most] = [voice, spoken];
    // Une tranche surtout silencieuse reste vide.
    if (most < step / 4) return;
    const last = grouped[grouped.length - 1];
    if (last && last.key === key && at * step - last.to < 1) last.to = (at + 1) * step;
    else grouped.push({ id: `t${at}`, key, from: at * step, to: (at + 1) * step });
  });
  return share(grouped);
}
