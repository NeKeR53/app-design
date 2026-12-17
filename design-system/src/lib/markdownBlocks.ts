/*
 * Découpe un texte Markdown en blocs qui se lisent seuls comme dans le texte entier (D-655). Pendant qu'une réponse
 * s'écrit, seul le dernier change : les autres ne sont ni relus ni redessinés.
 *
 * Une coupure se fait au début d'une ligne sans retrait qui suit une ligne vide, hors d'un bloc de code, et qui ne
 * continue pas une liste. Au moindre doute, il n'y a pas de coupure : un bloc trop long coûte du temps, un bloc coupé
 * au mauvais endroit changerait le rendu.
 */

/** Syntaxe qui lie des blocs éloignés : définition de lien, note, HTML qui traverse les lignes vides. */
const DOCUMENT_WIDE = /\r|\[\^|^[ \t>*+\-\d.)]*\[(?:\\[\s\S]|[^[\]\\])+\]:|^[ \t>*+\-\d.)]*<(?:script|pre|style|textarea|[!?])/im;
/** Début de bloc de code, au besoin dans un élément de liste. Une suite d'accents graves n'en a pas d'autre après elle. */
const FENCE = /^((?:[ \t]|[-*+][ \t]|\d{1,9}[.)][ \t])*)(`{3,}(?![^\n]*`)|~{3,})(.*)$/;
const LIST_ITEM = /^(?:[-*+]|\d{1,9}[.)])(?:[ \t]|$)/;
/** Début possible d'un bloc HTML : jusqu'à la ligne vide, une clôture y est du texte. */
const HTML = /^[ \t>*+\-\d.)]*</;
const BLANK = /^[ \t]*$/;

/** Blocs de `text`, dans l'ordre ; bout à bout, ils redonnent le texte. */
export function splitMarkdownBlocks(text: string): string[] {
  if (text.charCodeAt(0) === 0xfeff || DOCUMENT_WIDE.test(text)) return [text];
  const blocks: string[] = [];
  let blockStart = 0;
  let lineStart = 0;
  let afterBlank = false;
  let written = false;
  let html = false;
  let fence: { mark: string; indent: number } | null = null;
  for (const line of text.split("\n")) {
    if (BLANK.test(line)) {
      afterBlank = true;
      html = false;
    } else {
      const [, lead = "", mark = "", rest = ""] = FENCE.exec(line) ?? [];
      if (fence) {
        const indent = line.length - line.trimStart().length;
        const closes = mark.startsWith(fence.mark) && BLANK.test(lead) && BLANK.test(rest);
        if (fence.indent === 0) {
          if (closes && indent <= 3 && !lead.includes("\t")) fence = null;
        } else if (closes && indent === fence.indent && !lead.includes("\t")) {
          fence = null;
        } else if (mark || indent < fence.indent) {
          // Bloc de code d'une liste : il finit aussi avec elle, et sa profondeur n'est pas suivie ici.
          break;
        }
      } else {
        if (afterBlank && written && !/^[ \t]/.test(line) && !LIST_ITEM.test(line)) {
          blocks.push(text.slice(blockStart, lineStart));
          blockStart = lineStart;
        }
        if (mark) {
          if (html || lead.includes("\t")) break;
          // Jusqu'à trois espaces hors d'une liste, la fermeture se lit comme sans retrait.
          fence = { mark, indent: lead.length };
        }
      }
      if (!fence && HTML.test(line)) html = true;
      afterBlank = false;
      written = true;
    }
    lineStart += line.length + 1;
  }
  blocks.push(text.slice(blockStart));
  return blocks;
}
