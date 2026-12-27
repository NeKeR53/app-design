/*
 * Surligne des passages dans un texte Markdown déjà lu (D-870), sans toucher à sa mise en forme. Un passage peut
 * traverser du gras ou un lien : chacun de ses morceaux est surligné. Il s'arrête à la fin d'un bloc.
 */

/** Un passage à surligner, à sa première place. */
export interface MarkdownMark {
  text: string;
  /** D'où il vient : lu par les lecteurs d'écran (`Mark`). */
  source?: string;
  /** La phrase dite à voix haute (D-885) : ses morceaux ne sont pas un surlignage de source. */
  isSaid?: boolean;
}

interface HastText {
  type: "text";
  value: string;
}
interface HastElement {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}
type HastNode = HastText | HastElement;

const isText = (node: HastNode): node is HastText => node.type === "text";
/** Éléments dans une ligne : ils ne coupent pas un passage. */
const INLINE = new Set(["strong", "em", "del", "a", "code", "span"]);

/** Le texte tel qu'il se lit : sans signes de mise en forme, une espace entre les mots. */
const readable = (text: string) =>
  text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|__|~~|`/g, "")
    .replace(/\s+/g, " ")
    .trim();

const isSaid = (node: HastNode): boolean => !isText(node) && node.tagName === "mark" && node.properties?.["data-said"] !== undefined;
/** Tout ce morceau est dans la phrase dite : lui-même, ou un gras dont chaque morceau y est. */
const isWhollySaid = (node: HastNode): boolean =>
  isSaid(node) || (!isText(node) && INLINE.has(node.tagName ?? "") && (node.children?.length ?? 0) > 0 && (node.children ?? []).every(isWhollySaid));
const isFirstSaid = (node: HastNode): boolean => !isText(node) && (node.properties?.["data-said"] === "first" || (node.children ?? []).some(isFirstSaid));
const bare = (node: HastNode): HastNode[] => (isText(node) ? [node] : isSaid(node) ? (node.children ?? []) : [{ ...node, children: (node.children ?? []).flatMap(bare) }]);

/** Les morceaux voisins de la phrase dite tiennent dans une seule étiquette, gras compris (D-900). */
function gather(parent: HastElement) {
  const children: HastNode[] = [];
  let run: HastNode[] = [];
  const close = () => {
    if (run.length > 0) children.push({ type: "element", tagName: "mark", properties: { "data-said": run.some(isFirstSaid) ? "first" : "" }, children: run.flatMap(bare) });
    run = [];
  };
  for (const child of parent.children ?? []) {
    if (isWhollySaid(child)) {
      run.push(child);
      continue;
    }
    close();
    if (!isText(child)) gather(child);
    children.push(child);
  }
  close();
  parent.children = children;
}

/** Extension rehype : `marks` devient des éléments `mark`, une fois chacun. */
export function rehypeMarks(marks: readonly MarkdownMark[]) {
  return (root: HastElement) => {
    // Chaque caractère lu et sa place. Un saut de bloc ne se trouve dans aucun passage.
    let text = "";
    const at: { node: HastText; offset: number }[] = [];
    const push = (char: string, node: HastText, offset: number) => {
      text += char;
      at.push({ node, offset });
    };
    let last: HastText = { type: "text", value: "" };
    const walk = (node: HastNode) => {
      if (isText(node)) {
        last = node;
        for (let offset = 0; offset < node.value.length; offset++) {
          const char = node.value[offset] as string;
          if (!/\s/.test(char)) push(char, node, offset);
          else if (!/[ \n]$/.test(text)) push(" ", node, offset);
        }
        return;
      }
      if (node.tagName === "br") {
        if (!/[ \n]$/.test(text)) push(" ", last, last.value.length);
        return;
      }
      for (const child of node.children ?? []) walk(child);
      if (!INLINE.has(node.tagName ?? "") && !text.endsWith("\n")) push("\n", last, last.value.length);
    };
    walk(root);

    const cuts = new Map<HastText, { from: number; to: number; source: string | undefined; said: MarkdownMark | undefined }[]>();
    const taken = new Set<number>();
    for (const mark of marks) {
      const wanted = readable(mark.text);
      if (!wanted) continue;
      let start = text.indexOf(wanted);
      while (start >= 0 && taken.has(start)) start = text.indexOf(wanted, start + 1);
      if (start < 0) continue;
      for (let index = start; index < start + wanted.length; index++) {
        taken.add(index);
        const { node, offset } = at[index] as { node: HastText; offset: number };
        if (offset >= node.value.length) continue;
        const list = cuts.get(node) ?? [];
        const open = list.at(-1);
        // Les espaces doublées de la source restent dans le même morceau.
        if (open && index > start && open.source === mark.source && open.said === (mark.isSaid ? mark : undefined) && !node.value.slice(open.to, offset).trim()) open.to = offset + 1;
        else list.push({ from: offset, to: offset + 1, source: mark.source, said: mark.isSaid ? mark : undefined });
        cuts.set(node, list);
      }
    }
    if (cuts.size === 0) return;

    // Le premier morceau de la phrase dite porte son haut-parleur.
    let isFirst = true;
    const split = (parent: HastElement) => {
      parent.children = (parent.children ?? []).flatMap((child): HastNode[] => {
        if (!isText(child)) {
          split(child);
          return [child];
        }
        const list = cuts.get(child)?.sort((a, b) => a.from - b.from);
        if (!list) return [child];
        const parts: HastNode[] = [];
        let cursor = 0;
        for (const { from, to, source, said } of list) {
          if (from > cursor) parts.push({ type: "text", value: child.value.slice(cursor, from) });
          parts.push({ type: "element", tagName: "mark", properties: said ? { "data-said": isFirst ? "first" : "" } : source ? { title: source } : {}, children: [{ type: "text", value: child.value.slice(from, to) }] });
          if (said) isFirst = false;
          cursor = to;
        }
        if (cursor < child.value.length) parts.push({ type: "text", value: child.value.slice(cursor) });
        return parts;
      });
    };
    split(root);
    if (!isFirst) gather(root);
  };
}
