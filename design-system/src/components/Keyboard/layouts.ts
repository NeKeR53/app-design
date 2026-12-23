/* Place des lettres et des signes d'un clavier (D-838). Module interne de Keyboard. */

export type KeyboardLayout = "azerty" | "qwerty" | "qwertz";

type Rows = readonly [top: readonly string[], home: readonly string[], bottom: readonly string[]];

const split = (keys: string) => keys.split(" ");
const DIGITS = "1234567890";

const LETTERS: Record<KeyboardLayout, Rows> = {
  azerty: [split("A Z E R T Y U I O P ^ $"), split("Q S D F G H J K L M ù *"), split("< W X C V B N , ; : !")],
  qwerty: [split("Q W E R T Y U I O P [ ]"), split("A S D F G H J K L ; ' \\"), split("< Z X C V B N M , . /")],
  qwertz: [split("Q W E R T Z U I O P Ü +"), split("A S D F G H J K L Ö Ä #"), split("< Y X C V B N M , . -")],
};

/** Le clavier français d'un Mac a d'autres signes. */
const MAC_AZERTY: Rows = [LETTERS.azerty[0], split("Q S D F G H J K L M ù `"), split("< W X C V B N , ; : =")];

export const letterRows = (layout: KeyboardLayout, isMac: boolean): Rows => (isMac && layout === "azerty" ? MAC_AZERTY : LETTERS[layout]);

/** Rangée des chiffres : le signe écrit, puis le chiffre qu'il porte. */
export function digitRow(layout: KeyboardLayout, isMac: boolean): readonly (readonly [text: string, digit?: string])[] {
  const row = (before: string, digits: string, after: string) => [[before] as const, ...[...digits].map((text, i) => [text, DIGITS[i]!] as const), ...split(after).map((text) => [text] as const)];
  if (layout === "qwertz") return row("^", DIGITS, "ß ´");
  if (layout === "qwerty") return row("`", DIGITS, "- =");
  return isMac ? row("@", "&é\"'(§è!çà", ") -") : row("²", "&é\"'(-è_çà", ") =");
}
