/* Le texte d'un récit, découpé pour l'écran : des passages de deux lignes, et l'instant de chaque mot (D-877). */

/** Deux lignes de la carte au plus. */
const PASSAGE_CHARS = 170;
/** Ce que la voix marque à la fin d'une phrase et à une virgule, en caractères. */
const STOP = 9;
const BREATH = 3;

export interface NarrationWord {
  text: string;
  /** Début du mot, de 0 à 1 sur ce qui reste à dire. Sous 0 : déjà dit. */
  at: number;
}

export interface NarrationPassage {
  words: NarrationWord[];
  /** Début et fin du passage, de 0 à 1. */
  from: number;
  to: number;
}

const weightOf = (word: string) => word.length + 1 + (/[.!?…:]["»)]?$/.test(word) ? STOP : /[,;]$/.test(word) ? BREATH : 0);

/** Les phrases entières se suivent dans un passage ; une phrase trop longue se coupe entre deux mots. */
function passagesOf(words: readonly string[]): string[][] {
  const passages: string[][] = [];
  let passage: string[] = [];
  let length = 0;
  let sentence: string[] = [];
  const close = () => {
    const size = sentence.join(" ").length;
    if (passage.length > 0 && length + size + 1 > PASSAGE_CHARS) {
      passages.push(passage);
      passage = [];
      length = 0;
    }
    passage.push(...sentence);
    length += size + 1;
    sentence = [];
  };
  for (const word of words) {
    if (sentence.length > 0 && sentence.join(" ").length + word.length + 1 > PASSAGE_CHARS) close();
    sentence.push(word);
    if (/[.!?…]["»)]?$/.test(word)) close();
  }
  if (sentence.length > 0) close();
  if (passage.length > 0) passages.push(passage);
  return passages;
}

/** `said` : caractères déjà dits, au début d'une phrase. Les passages entièrement dits ne reviennent pas. */
export function narrationPassages(text: string, said = 0): NarrationPassage[] {
  const words = text.split(/\s+/).filter(Boolean);
  const share = text.length > 0 ? Math.max(0, Math.min(1, said / text.length)) : 0;
  const total = words.reduce((sum, word) => sum + word.length + 1, 0);
  let read = 0;
  let spent = 0;
  const timed = words.map((word) => {
    const isSaid = read < Math.floor(share * total);
    read += word.length + 1;
    const start = spent;
    if (!isSaid) spent += weightOf(word);
    return { word, start: isSaid ? -1 : start };
  });
  const rest = Math.max(1, spent);
  let index = 0;
  const passages = passagesOf(words).map((passage) => {
    const own = timed.slice(index, index + passage.length);
    index += passage.length;
    const last = timed[index];
    return {
      words: own.map(({ word, start }) => ({ text: word, at: start < 0 ? -1 : start / rest })),
      from: Math.max(0, own[0]?.start ?? 0) / rest,
      to: last ? Math.max(0, last.start) / rest : 1,
    };
  });
  const left = passages.filter((passage) => passage.words.some(({ at }) => at >= 0));
  return left.length > 0 ? left : passages.slice(-1);
}
