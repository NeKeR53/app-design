/*
 * Rendu de Markdown (GFM) en lecture. Spec : Markdown.spec.md. Décisions : D-300 à D-304 ; D-494 ; D-524 ; D-655 ; D-699.
 * Exporté par la sous-entrée `socle-ui/markdown` (D-300) : react-markdown et remark-gfm sont
 * des dépendances facultatives, installées par l'app qui s'en sert.
 */
import { Children, createContext, Fragment, memo, useContext, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Code } from "../Code/Code";
import { Separator } from "../Separator/Separator";
import { IconButton } from "../IconButton/IconButton";
import { Link } from "../Link/Link";
import { Mark } from "../Mark/Mark";
import { Check, Copy, Volume2 } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { useScrollEdges } from "../../lib/scrollEdges";
import { codeRendererFor } from "../../lib/codeRenderers";
import { splitMarkdownBlocks } from "../../lib/markdownBlocks";
import { type MarkdownMark, rehypeMarks } from "../../lib/markdownMarks";

export type { MarkdownMark } from "../../lib/markdownMarks";

export type MarkdownHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface MarkdownProps {
  /** Texte Markdown (GFM). */
  children: string;
  /** Niveau HTML de `#` ; `##` vaut le niveau suivant, jusqu'à 6 (D-302). Défaut : 2. */
  headingLevel?: MarkdownHeadingLevel;
  /** Reçoit l'adresse de chaque lien ; la navigation du navigateur est alors annulée (D-303). */
  onLinkPress?: (href: string) => void;
  /** Affiche une image. Sans lui, une image devient un lien vers son adresse (D-303). */
  renderImage?: (src: string, alt: string) => ReactNode;
  /** Rendu propre d'un bloc de code d'un langage (un schéma) ; `undefined` garde le bloc (D-304). */
  renderCode?: (language: string, text: string) => ReactNode | undefined;
  /** Passages repris d'une source, surlignés (`Mark`) dans le texte mis en forme, à leur première place (D-870). */
  marks?: readonly MarkdownMark[];
  /**
   * La phrase de ce texte dite à voix haute (D-885) : fond doux et petit haut-parleur. `onReplay` la redit ; sans lui
   * (voix éteinte), pas de haut-parleur. `isSpeaking` : elle se dit en ce moment.
   */
  spoken?: MarkdownSpoken | undefined;
}

export interface MarkdownSpoken {
  text: string;
  isSpeaking?: boolean | undefined;
  onReplay?: (() => void) | undefined;
}

const SpokenContext = createContext<MarkdownSpoken | null>(null);

/** Le premier mot, et la suite : le haut-parleur ne reste jamais seul au bout d'une ligne. */
function firstWord(children: ReactNode): [ReactNode, ReactNode] {
  const [first, ...rest] = Children.toArray(children);
  const cut = typeof first === "string" ? /^\S+/.exec(first)?.[0].length : undefined;
  return cut === undefined || typeof first !== "string" ? [null, children] : [first.slice(0, cut), [first.slice(cut), ...rest]];
}

/**
 * La phrase dite, en étiquette dans sa ligne (D-900) : un contour et de l'air autour du texte. Longue, elle passe à la
 * ligne en deux étiquettes entières, qui ne se touchent pas : son paragraphe a des lignes plus hautes.
 */
function Said({ isFirst, children }: { isFirst: boolean; children: ReactNode }) {
  const m = useMessages();
  const spoken = useContext(SpokenContext);
  const canReplay = isFirst && spoken?.onReplay !== undefined;
  const [lead, rest] = canReplay ? firstWord(children) : [null, children];
  return (
    <span
      data-said=""
      data-speaking={spoken?.isSpeaking || undefined}
      className="me-1 rounded-md border border-[color-mix(in_oklab,var(--accent)_32%,transparent)] bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] px-[9px] py-1 [-webkit-box-decoration-break:clone] [box-decoration-break:clone] data-[speaking]:border-accent motion-safe:data-[speaking]:animate-pulse"
    >
      {canReplay && (
        <span className="whitespace-nowrap">
          <button
            type="button"
            aria-label={m.markdownReplay}
            title={m.markdownReplay}
            onClick={spoken.onReplay}
            className={cx("me-1.5 inline-grid size-[1.25em] cursor-pointer place-items-center rounded-[4px] border-0 bg-transparent p-0 align-[-0.22em] text-accent", nativeFocusRing)}
          >
            <Volume2 aria-hidden className="size-[0.95em]" />
          </button>
          {lead}
        </span>
      )}
      {rest}
    </span>
  );
}

/** Extensions de lecture : GFM seulement (D-309). */
const plugins = [remarkGfm];

/** Durée du retour « Bloc copié » (D-304). */
const COPY_FEEDBACK_MS = 2000;

/** Nœud hast minimal : react-markdown passe `node` à chaque composant. */
interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const textOf = (node: HastNode | undefined): string =>
  !node ? "" : node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");

/** Le nœud contient une image avec une adresse : avec `renderImage`, l'app la rend, en bloc le plus souvent (D-494). */
const hasImage = (node: HastNode | undefined): boolean =>
  !!node && ((node.tagName === "img" && typeof node.properties?.src === "string" && node.properties.src !== "") || (node.children ?? []).some(hasImage));

/** La phrase dite est dans cette ligne (D-900), dans un gras ou un lien compris. */
const holdsSaid = (node: HastNode | undefined): boolean =>
  (node?.children ?? []).some((child) => child.properties?.["data-said"] !== undefined || (["strong", "em", "del", "a"].includes(child.tagName ?? "") && holdsSaid(child)));
/** Ses lignes sont plus hautes : deux morceaux d'étiquette ne se touchent pas. */
const SAID_LINES = "pe-2.5 leading-[2.15]";

/** Bloc de code avec « Copier le bloc » (D-304). */
function CodeBlock({ text }: { text: string }) {
  const m = useMessages();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const label = state === "copied" ? m.blockCopied : state === "failed" ? m.copyFailed : m.copyBlock;
  return (
    <div className="group/code relative mb-3">
      <Code block>{text}</Code>
      <span
        className={cx(
          "absolute top-1 right-1 rounded-md bg-field transition-opacity duration-[var(--dur-fast)]",
          state === "idle" && "opacity-0 group-hover/code:opacity-100 group-focus-within/code:opacity-100 [@media(hover:none)]:opacity-100",
        )}
      >
        <IconButton
          icon={state === "copied" ? <Check /> : <Copy />}
          label={label}
          onPress={() => {
            clearTimeout(timer.current);
            navigator.clipboard.writeText(text).then(
              () => setState("copied"),
              () => setState("failed"),
            );
            timer.current = setTimeout(() => setState("idle"), COPY_FEEDBACK_MS);
          }}
        />
      </span>
    </div>
  );
}

/** Tailles des titres (D-301) : elles ne dépendent que du nombre de `#`. */
const headingSize = ["text-[1.25em]", "text-[1.125em]", "text-[1em]", "text-[1em]", "text-[1em]", "text-[1em]"];

const alignClass = (align: unknown) => (align === "right" ? "text-end" : align === "center" ? "text-center" : "text-start");

/**
 * Rendus propres à un `Markdown` (niveau des titres, images, blocs de code). Les composants du texte les lisent ici et
 * non par fermeture : l'analyse d'un bloc ne dépend alors que de son texte et se partage entre les instances (D-699).
 */
interface Rendering {
  headingLevel: MarkdownHeadingLevel;
  renderImage: MarkdownProps["renderImage"];
  renderCode: MarkdownProps["renderCode"];
}

const RenderingContext = createContext<Rendering>({ headingLevel: 2, renderImage: undefined, renderCode: undefined });

const link = (href: string, label: ReactNode) => <Link href={href}>{label}</Link>;

function heading(depth: number) {
  return function Heading({ children: content }: { children?: ReactNode }) {
    const { headingLevel } = useContext(RenderingContext);
    const Tag = `h${Math.min(6, headingLevel + depth - 1)}` as "h2";
    return <Tag className={cx("mt-5 mb-2 font-semibold leading-[1.35] text-fg", headingSize[depth - 1])}>{content}</Tag>;
  };
}

/**
 * Un paragraphe qui porte une image rendue par l'app devient un bloc : son rendu (vignette, cadre) peut contenir des
 * <div>, interdits dans un <p> (D-494). Même marge ; sans `renderImage`, toujours un <p>.
 */
function Paragraph({ children: content, node }: { children?: ReactNode; node?: unknown }) {
  const { renderImage } = useContext(RenderingContext);
  return renderImage && hasImage(node as HastNode | undefined) ? <div className="m-0 mb-3">{content}</div> : <p className={cx("m-0 mb-3", holdsSaid(node as HastNode | undefined) && SAID_LINES)}>{content}</p>;
}

function Pre({ node }: { node?: unknown }) {
  const { renderCode } = useContext(RenderingContext);
  const code = (node as HastNode | undefined)?.children?.find((c) => c.tagName === "code");
  const className = code?.properties?.className;
  const language = (Array.isArray(className) ? className : [className]).map(String).find((c) => c.startsWith("language-"))?.slice(9) ?? "";
  // Le rendu Markdown ajoute un retour final au contenu du bloc.
  const text = textOf(code).replace(/\n$/, "");
  // `renderCode` d'abord ; sinon un rendu enregistré par une sous-entrée, comme socle-ui/mermaid (D-524).
  const custom = language ? (renderCode?.(language, text) ?? codeRendererFor(language)?.(text)) : undefined;
  return custom !== undefined ? <div className="mb-3">{custom}</div> : <CodeBlock text={text} />;
}

function TaskBox({ checked, type }: { checked?: boolean | undefined; type?: string | undefined }) {
  const m = useMessages();
  return type === "checkbox" ? (
    // Case statique (D-304) : le texte ne change pas d'un clic.
    <span
      role="img"
      aria-label={checked ? m.taskDone : m.taskTodo}
      className={cx(
        "absolute top-[0.3em] left-0 grid size-3.5 place-items-center rounded-sm border",
        checked ? "border-fg bg-fg text-surface" : "border-line-strong bg-surface",
      )}
    >
      {checked && <Check size={11} style={{ strokeWidth: 2.4 }} />}
    </span>
  ) : null;
}

/** Le tableau défile seul ; il s'efface du côté où il continue (D-874). */
function Table({ children: content }: { children?: ReactNode }) {
  const m = useMessages();
  const zone = useRef<HTMLDivElement>(null);
  const goesOn = useScrollEdges(zone, "x");
  return (
    <div ref={zone} role="region" aria-label={m.table} tabIndex={0} data-goes-on={goesOn} className={cx("socle-md-table mb-3 max-w-full overflow-auto rounded-sm", nativeFocusRing)}>
      <table className="min-w-full border-separate border-spacing-0">{content}</table>
    </div>
  );
}

function Image({ src, alt }: { src?: unknown; alt?: string | undefined }) {
  const m = useMessages();
  const { renderImage } = useContext(RenderingContext);
  const address = typeof src === "string" ? src : "";
  const text = alt || m.image;
  // Une image ne se charge jamais d'elle-même (D-303).
  if (address && renderImage) return <>{renderImage(address, alt ?? "")}</>;
  return address ? link(address, text) : <>{text}</>;
}

/**
 * Une cellule ne coupe jamais un mot (D-874) : c'est le tableau qui défile. Un texte long garde une largeur lisible, une
 * cellule alignée à droite (un nombre, un montant) reste sur une ligne.
 */
const cellClass = "border-b border-line px-2.5 py-1.5 [overflow-wrap:break-word]";
const LONG_CELL = 24;
const cellWidth = (align: unknown, node: unknown) =>
  align === "right" ? "whitespace-nowrap" : textOf(node as HastNode | undefined).length > LONG_CELL ? "min-w-[12em]" : "";

/** Composants du texte : les mêmes pour toutes les instances, ce qui rend l'analyse d'un bloc partageable (D-699). */
const components: Components = {
  h1: heading(1),
  h2: heading(2),
  h3: heading(3),
  h4: heading(4),
  h5: heading(5),
  h6: heading(6),
  p: Paragraph,
  strong: ({ children: content }) => <strong className="font-semibold">{content}</strong>,
  // Avec `onLinkPress`, le clic est intercepté plus haut, sur la racine (D-303).
  a: ({ href, children: content }) => (href ? link(href, content) : <>{content}</>),
  code: ({ children: content }) => <Code>{content}</Code>,
  pre: Pre,
  blockquote: ({ children: content }) => (
    <blockquote className="m-0 mb-3 border-l-[3px] border-line-strong pl-3 text-fg-2 [&>:last-child]:mb-0">{content}</blockquote>
  ),
  hr: () => <Separator />,
  ul: ({ children: content, className }) => (
    <ul className={cx("m-0 mb-3 [li>&]:mb-0 [li>&]:mt-0.5", String(className ?? "").includes("contains-task-list") ? "list-none pl-0" : "list-disc pl-6")}>{content}</ul>
  ),
  ol: ({ children: content, start }) => (
    <ol start={start} className="m-0 mb-3 list-decimal pl-6 [li>&]:mt-0.5 [li>&]:mb-0">
      {content}
    </ol>
  ),
  li: ({ children: content, className, node }) => {
    const task = String(className ?? "").includes("task-list-item");
    const input = task ? (node as HastNode | undefined)?.children?.find((c) => c.tagName === "input") : undefined;
    const done = Boolean(input?.properties?.checked);
    return <li className={cx("my-0.5 [&>p]:mb-1", task && "relative list-none pl-[22px]", done && "text-fg-2", holdsSaid(node as HastNode | undefined) && SAID_LINES)}>{content}</li>;
  },
  input: TaskBox,
  table: Table,
  th: ({ children: content, style }) => (
    <th className={cx(cellClass, "align-bottom text-sm font-medium whitespace-nowrap text-fg-2", alignClass(style?.textAlign))}>{content}</th>
  ),
  td: ({ children: content, style, node }) => (
    <td className={cx(cellClass, "align-top", cellWidth(style?.textAlign, node), alignClass(style?.textAlign))}>{content}</td>
  ),
  img: Image,
  // Seul `marks` crée cet élément (D-870) : le HTML du texte est ignoré.
  mark: ({ children: content, title, node }) => {
    const said = (node as HastNode | undefined)?.properties?.["data-said"];
    if (said !== undefined) return <Said isFirst={said === "first"}>{content}</Said>;
    return <Mark {...(title ? { source: title } : {})}>{String(content ?? "")}</Mark>;
  },
};

/**
 * Blocs déjà lus, du plus ancien au plus récent : le texte d'un bloc donne toujours le même rendu (D-699). Un bloc
 * remonté (relevé qui défile, conversation rouverte, second rendu du mode strict) n'est pas relu. Borné en nombre de
 * blocs et en caractères ; le plus ancien sort d'abord.
 */
const parsed = new Map<string, ReactElement>();
/** Blocs gardés au plus, et leurs caractères au plus : quelques centaines de réponses longues. */
const PARSED_BLOCKS = 2000;
const PARSED_CHARS = 2_000_000;
let parsedChars = 0;
let reads = 0;

/** Rendu d'un bloc, lu une seule fois par texte tant qu'il reste dans la mémoire. */
function readBlock(text: string): ReactElement {
  const kept = parsed.get(text);
  if (kept) {
    // Relu récemment : il passe en dernier, loin de la sortie.
    parsed.delete(text);
    parsed.set(text, kept);
    return kept;
  }
  // `Markdown` de react-markdown n'a pas de hook : l'appeler ici rend l'arbre de React du bloc.
  const tree = ReactMarkdown({ children: text, remarkPlugins: plugins, components, skipHtml: true });
  reads += 1;
  parsed.set(text, tree);
  parsedChars += text.length;
  while (parsed.size > PARSED_BLOCKS || (parsedChars > PARSED_CHARS && parsed.size > 1)) {
    const oldest = parsed.keys().next().value as string;
    parsed.delete(oldest);
    parsedChars -= oldest.length;
  }
  return tree;
}

/** Nombre de blocs lus depuis le chargement, pour les stories (non exporté par `socle-ui/markdown`). */
export function markdownBlocksRead(): number {
  return reads;
}

/** Un bloc du texte : relu seulement quand son texte change (D-655), et pris dans la mémoire s'il a déjà été lu (D-699). */
const Block = memo(function Block({ text }: { text: string }) {
  return readBlock(text);
});

/** Le texte entier avec ses passages surlignés : un passage se cherche dans tout le texte, sans la mémoire des blocs (D-870). */
const Marked = memo(function Marked({ text, marks }: { text: string; marks: readonly MarkdownMark[] }) {
  return ReactMarkdown({ children: text, remarkPlugins: plugins, rehypePlugins: [[rehypeMarks, marks]], components, skipHtml: true });
});

/** Texte Markdown avec la typographie de Socle (D-301). Le HTML écrit dans le texte est ignoré (D-303). */
export const Markdown = memo(function Markdown({ children, headingLevel = 2, onLinkPress, renderImage, renderCode, marks, spoken }: MarkdownProps) {
  const said = spoken?.text;
  const passages = useMemo(() => (said ? [...(marks ?? []), { text: said, isSaid: true }] : marks), [marks, said]);
  const rendering = useMemo<Rendering>(() => ({ headingLevel, renderImage, renderCode }), [headingLevel, renderImage, renderCode]);
  const blocks = useMemo(() => splitMarkdownBlocks(children), [children]);

  // Un lien ne navigue pas quand l'app le reçoit (D-303) : clic, Entrée, clic du milieu compris.
  const root = useRef<HTMLDivElement>(null);
  const press = useRef(onLinkPress);
  press.current = onLinkPress;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const intercept = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || !press.current || !el.contains(a)) return;
      e.preventDefault();
      if (e.type === "click") press.current(a.getAttribute("href") ?? "");
    };
    el.addEventListener("click", intercept);
    el.addEventListener("auxclick", intercept);
    return () => {
      el.removeEventListener("click", intercept);
      el.removeEventListener("auxclick", intercept);
    };
  }, []);

  return (
    <RenderingContext.Provider value={rendering}>
      <div ref={root} className="socle-box min-w-0 font-sans text-md leading-[1.6] [overflow-wrap:anywhere] text-fg [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {passages && passages.length > 0 ? (
          <SpokenContext.Provider value={spoken ?? null}>
            <Marked text={children} marks={passages} />
          </SpokenContext.Provider>
        ) : (
          blocks.map((text, index) => (
            // Un bloc garde sa place : pendant l'écriture, le texte ne fait que s'allonger.
            <Fragment key={index}>
              {index > 0 && "\n"}
              <Block text={text} />
            </Fragment>
          ))
        )}
      </div>
    </RenderingContext.Provider>
  );
});

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Markdown.displayName = "Markdown";
