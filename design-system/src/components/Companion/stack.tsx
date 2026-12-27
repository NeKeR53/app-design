/*
 * La pile de `Companion` (D-878) : une carte par notification, celle de devant entière, les autres derrière. La liste
 * montre tout ; la carte d'un agent montre son plan. Un seul dessin pour tous les genres. Spec : Companion.spec.md.
 * - Un clic sur le corps d'une carte n'ouvre rien. Un texte, un contenu ou du code coupé porte « Tout voir » (D-879).
 * - L'app donne les cartes. Celle qui part reste ici le temps de sa sortie, avec « C'est noté » si une réponse le dit.
 */
import { type CSSProperties, type KeyboardEvent, type ReactNode, memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, File as FileIcon, FileImage, FileSpreadsheet, FileText, ListX, Play, X } from "../../icons";
import { markTone } from "../../lib/logoTone";
import { Checkbox } from "../Checkbox/Checkbox";
import { cx } from "../../lib/cx";
import type { Hue } from "../../lib/hue";
import { useMessages } from "../../provider/SocleProvider";
import type { CompanionAnswer, CompanionItem, CompanionTool } from "./Companion";

/** Une réponse dans une carte. */
export interface CompanionCardAnswer extends CompanionAnswer {
  /** Les réponses se valent (« 10 h 30 », « 14 h ») : un trait, aucune en avant. */
  isChoice?: boolean;
  /** Ouvre un champ dans la carte, au lieu de répondre : `onReply` donne le texte. */
  hasField?: boolean;
  /** « Ouvrir » (D-884) : à droite. La carte s'agrandit (`isGrowable`), sinon l'app l'ouvre en grand (`onOpen`). */
  isOpener?: boolean;
  /** Dit un instant dans la carte quand elle part : « Réservé à 14 h ». */
  done?: string;
}

/** Un geste discret : une petite icône, son nom au survol. */
export interface CompanionCardTool extends CompanionTool {
  /** Vient de se faire : une coche. L'app change aussi le nom (« Copié »), puis revient. */
  isDone?: boolean;
  /** Une lettre du clavier, sur la carte de devant : « v », « c ». */
  shortcut?: string;
}

export interface CompanionFile {
  id: string;
  name: string;
  /** « PDF · 3 pages · 240 Ko ». */
  detail?: string;
  kind?: "image" | "pdf" | "text" | "sheet" | "video" | "other";
  /** Vignette. Sans elle, l'icône du genre. */
  src?: string;
  /** Durée d'une vidéo : « 1:24 ». */
  duration?: string;
  tools?: readonly CompanionCardTool[];
}

/** Une étape du plan d'un agent. */
export interface CompanionStep {
  id: string;
  title: string;
  state: "done" | "current" | "next";
  /** Ce qu'il fait en ce moment : « 8 catalogues sur 12 ». */
  detail?: string;
}

/** Une réplique d'un extrait : qui, et ce qu'il a dit. */
export interface CompanionLine {
  id: string;
  by?: string;
  text: string;
}

/** Une ligne à cocher (D-886). L'app tient la case : `onCheck` demande, `isChecked` dit. */
export interface CompanionCheck {
  id: string;
  title: string;
  detail?: string;
  isChecked: boolean;
  /** « 12:31 » : le passage d'où elle vient. */
  time?: string;
  /** Les répliques de ce passage. L'heure les ouvre sous la ligne. */
  excerpt?: readonly CompanionLine[];
}

/** Une carte : qui, quoi, le contenu à sa forme, une ligne de gestes. */
export interface CompanionCard {
  id: string;
  /** Celui qui parle. */
  by: string;
  /** Ce qu'il fait : « Relève tes mails ». */
  action?: string;
  /** De quoi il parle : « Icônes des agents ». Il prend la place d'`action` ; dans la liste, il passe devant. */
  subject?: string;
  /** La demande à laquelle la carte répond, en une phrase (D-884) : « Vous avez demandé des icônes sans fond. » */
  request?: string;
  /**
   * Ce qui est à juger (D-884), en aperçu de 170 px : la première image ; agrandie, les deux premières côte à côte. Sa
   * place est gardée avant que l'image arrive. Un clic ouvre, comme « Ouvrir ».
   */
  preview?: readonly { id: string; src?: string; alt: string }[];
  /** « Ouvrir » agrandit la carte sur place, avec le champ de la note. */
  isGrowable?: boolean;
  /** Après `by`, en discret et sans « · » (D-886) : « 1 h 02, avec Camille ». Il prend la place d'`action`. */
  meta?: string;
  /** 440 px de large au lieu de 380 : une liste à cocher, un compte rendu (D-886). */
  isWide?: boolean;
  /** Des actions à cocher, sous le texte (D-886). La réponse `isPrimary` les fait : Entrée sur une case la donne. */
  checklist?: { question?: string; rows: readonly CompanionCheck[] };
  /** Des colonnes titrées, sous le texte (D-886) : « Décidé », « À faire ». */
  columns?: readonly { title: string; lines: readonly CompanionLine[] }[];
  /** Avec `subject`, ce que la liste dit sous lui. Défaut : `title`, sinon `text`. */
  line?: string;
  /** « 10:32 », ou une fonction de l'heure : « 4 min » est relu tant que la carte est là. */
  time?: string | ((now: number) => string);
  icon?: ReactNode;
  logo?: string;
  hue?: Hue;
  /** Il n'a pas pu finir : anneau rouge. */
  isFailed?: boolean;
  title?: string;
  /** Un texte long se plie à trois lignes, puis se déplie d'un clic dans la carte. */
  text?: string;
  /** Se lit en entier tout de suite : une réponse demandée. */
  isWhole?: boolean;
  /** Une commande, sur une ligne. */
  code?: string;
  /** Contenu mis en forme par l'app, comme `Markdown`. Il défile. */
  content?: ReactNode;
  /** `content` commence en aperçu de 88 px, comme un `text` : une nouvelle, un compte rendu, une panne. */
  isBrief?: boolean;
  /** Une ligne chacun : trois mails, ou les éléments d'une question. */
  items?: readonly CompanionItem[];
  /** Les lignes se choisissent : `onItem`. */
  hasItemChoice?: boolean;
  images?: readonly { id: string; src: string; alt: string }[];
  files?: readonly CompanionFile[];
  steps?: readonly CompanionStep[];
  answers?: readonly CompanionCardAnswer[];
  /**
   * Champ ouvert par une réponse `hasField`. `value` : une note déjà écrite, gardée après un envoi raté. Agrandie, la carte
   * le montre ouvert, avec `send` (« Envoyer la note ») et `skip` (la réponse sans note : « OK sans note »).
   */
  field?: { label: string; placeholder?: string; value?: string; send?: string; skip?: string };
  /** Ce qui n'a pas marché : « Votre réponse n'est pas partie. » */
  problem?: string;
  tools?: readonly CompanionCardTool[];
  /** L'app attend le service : les gestes se taisent. */
  isBusy?: boolean;
}

export interface CompanionStack {
  /** Dans l'ordre de l'app. Toutes : le compte est leur nombre. */
  cards: readonly CompanionCard[];
  isOpen: boolean;
  /** Carte de devant. Défaut : la première. */
  front?: string;
  /** Toutes d'un coup, une ligne chacune. */
  isList?: boolean;
  /** Un agent choisi : sa carte à la place de la pile. */
  agent?: { id: string; card: CompanionCard };
  /** La fenêtre a le clavier : la pile prend le focus. Sinon, elle ne vole rien. */
  hasKeyboard?: boolean;
  onFront?: (id: string) => void;
  onList?: (isList: boolean) => void;
  onClose?: (id: string) => void;
  onCloseAll?: () => void;
  onAnswer?: (card: string, answer: string) => void;
  onItem?: (card: string, item: string) => void;
  /** Une case d'une `checklist` a changé. L'app rend la carte avec `isChecked` à jour. */
  onCheck?: (card: string, row: string, isChecked: boolean) => void;
  onReply?: (card: string, answer: string, text: string) => void;
  onTool?: (card: string, tool: string, file?: string) => void;
  /** Un champ s'ouvre : l'app donne le clavier à la fenêtre. */
  onField?: (card: string) => void;
  /** « Ouvrir » ou un clic sur l'aperçu, quand la carte ne s'agrandit pas : l'app montre en grand. */
  onOpen?: (card: string) => void;
}

/** Durée de « C'est noté » dans la carte, puis de sa sortie. */
const DONE_MS = 850;
const LEAVE_MS = 320;
/** Au-delà, un texte se plie. */

const FILE_ICONS = { image: FileImage, pdf: FileText, text: FileText, sheet: FileSpreadsheet, video: Play, other: FileIcon } as const;

function Avatar({ card }: { card: CompanionCard }) {
  return (
    <span
      aria-hidden="true"
      data-hue={card.hue || undefined}
      data-logo={card.logo ? "" : undefined}
      className={cx("socle-cp-avatar", card.isFailed && "socle-cp-failed")}
      style={card.hue ? ({ "--hue": `var(--hue-${card.hue})` } as CSSProperties) : undefined}
    >
      {card.logo ? <img src={card.logo} alt="" draggable={false} onLoad={markTone} /> : card.icon}
    </span>
  );
}

function Tool({ tool, isDisabled, onPress }: { tool: CompanionCardTool; isDisabled?: boolean | undefined; onPress: () => void }) {
  return (
    <span data-name={tool.label} data-done={tool.isDone || undefined} className="socle-cp-hint">
      <RACButton className="socle-cp-tool" aria-label={tool.label} isDisabled={isDisabled ?? false} onPress={onPress}>
        {tool.isDone ? <Check /> : tool.icon}
      </RACButton>
    </span>
  );
}

function Thumb({ file, isSmall }: { file: CompanionFile; isSmall?: boolean }) {
  const kind = file.kind ?? "other";
  const Kind = FILE_ICONS[kind];
  return (
    <span aria-hidden="true" data-kind={kind} data-small={isSmall || undefined} className="socle-cp-thumb">
      {file.src && <img src={file.src} alt="" draggable={false} />}
      {(!file.src || kind === "video") && <Kind />}
      {file.duration && !isSmall && <em>{file.duration}</em>}
    </span>
  );
}

const FileName = ({ file }: { file: CompanionFile }) => (
  <span className="socle-cp-filename">
    <b title={file.name}>{file.name}</b>
    {file.detail && <small>{file.detail}</small>}
  </span>
);

function Steps({ steps }: { steps: readonly CompanionStep[] }) {
  return (
    <ol className="socle-cp-plan">
      {steps.map((step) => (
        <li key={step.id} data-step={step.state} aria-current={step.state === "current" ? "step" : undefined}>
          <i aria-hidden="true">{step.state === "done" && <Check />}</i>
          <span>
            {step.title}
            {step.detail && <small key={step.detail}>{step.detail}</small>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Une zone plus large que sa place : un tableau, une commande sur une ligne. */
const isWide = (zone: HTMLElement) => [zone, ...zone.querySelectorAll<HTMLElement>("div, span, pre, table")].some((one) => one.clientWidth > 0 && one.scrollWidth > one.clientWidth + 2 && getComputedStyle(one).overflowX !== "visible");

/** La carte agrandie, ou non, et le geste qui change. */
interface Grow {
  isOpen: boolean;
  onToggle: () => void;
}

interface ReadProps {
  /** `preview` : 88 px d'aperçu. `whole` : 300 px, puis défile. `code` : une ligne. */
  kind: "preview" | "whole" | "code";
  /** Le texte, quand il n'y a que lui : une ligne qui s'allonge ne change pas de hauteur. */
  text?: string | undefined;
  isRich?: boolean;
  grow: Grow;
  children: ReactNode;
}

/** Un texte, un contenu ou du code : « Tout voir » paraît seulement s'il est coupé, en hauteur ou en largeur. */
function Read({ kind, text, isRich, grow: { isOpen, onToggle }, children }: ReadProps) {
  const m = useMessages();
  const zone = useRef<HTMLElement | null>(null);
  const [isCut, setCut] = useState(false);
  const [hasMore, setMore] = useState(false);
  const setZone = (node: HTMLElement | null) => {
    zone.current = node;
  };
  // L'observateur relit après la mise en page : quand le texte s'allonge, ou qu'une image arrive.
  useLayoutEffect(() => {
    const node = zone.current;
    const flow = node?.firstElementChild;
    if (!node || !flow) return;
    if (!isOpen) node.scrollTop = 0;
    const watcher = new ResizeObserver(() => {
      setMore(node.scrollHeight - node.clientHeight - node.scrollTop > 2);
      // Agrandie, elle garde « Réduire » : la coupure se juge réduite.
      if (!isOpen) setCut(node.scrollHeight - node.clientHeight > 2 || isWide(node));
    });
    watcher.observe(node);
    watcher.observe(flow);
    return () => watcher.disconnect();
  }, [isOpen, text]);
  const hasButton = isCut || isOpen;
  const shared = {
    ref: setZone,
    "data-rich": isRich ? "" : undefined,
    // Ce qui défile se lit au clavier.
    tabIndex: isOpen || (kind === "whole" && isCut) ? 0 : undefined,
    onScroll: (event: { currentTarget: HTMLElement }) => setMore(event.currentTarget.scrollHeight - event.currentTarget.clientHeight - event.currentTarget.scrollTop > 2),
  };
  return (
    <div className="socle-cp-read" data-kind={kind} data-open={isOpen || undefined} data-cut={hasButton || undefined} data-more={hasMore || undefined}>
      {kind === "code" ? (
        <code {...shared} className="socle-cp-code">
          <span>{children}</span>
        </code>
      ) : (
        <div {...shared} className="socle-cp-body">
          <div>{children}</div>
        </div>
      )}
      {hasButton && (
        <RACButton className="socle-cp-more" aria-expanded={isOpen} onPress={onToggle}>
          {isOpen ? m.companionShowLess : m.companionShowAll}
          {isOpen ? <ChevronUp /> : <ChevronDown />}
        </RACButton>
      )}
    </div>
  );
}

/** Ce qui est à juger. Une image absente ou lente garde sa place : la carte ne bouge pas quand elle arrive. */
function Preview({ card, isOpen, onOpen }: { card: CompanionCard; isOpen: boolean; onOpen: () => void }) {
  const items = card.preview?.slice(0, isOpen ? 2 : 1) ?? [];
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  return (
    <div className="socle-cp-preview">
      {items.map((item) => (
        <RACButton key={item.id} className="socle-cp-shot" aria-label={item.alt} isDisabled={card.isBusy ?? false} onPress={onOpen}>
          {item.src && !failed.has(item.src) && <img src={item.src} alt="" draggable={false} onError={() => setFailed((known) => new Set([...known, item.src ?? ""]))} />}
        </RACButton>
      ))}
    </div>
  );
}

/** Les passages ouverts sous les lignes à cocher : la pile les tient, Échap les referme. */
interface Peek {
  open: ReadonlySet<string>;
  toggle: (key: string) => void;
}
const peekKey = (card: string, row: string) => `${card}\n${row}`;

/** Des actions à cocher, chacune avec l'heure de son passage (D-886). */
function Checklist({ card, stack, peek }: { card: CompanionCard; stack: CompanionStack; peek: Peek }) {
  const m = useMessages();
  const { question, rows = [] } = card.checklist ?? {};
  return (
    <>
      {question && <p className="socle-cp-question">{question}</p>}
      <ul className="socle-cp-checks">
        {rows.map((row) => {
          const key = peekKey(card.id, row.id);
          const isOpen = peek.open.has(key);
          return (
            <li key={row.id}>
              <Checkbox isSelected={row.isChecked} isDisabled={card.isBusy ?? false} {...(row.detail ? { description: row.detail } : {})} onChange={(isChecked) => stack.onCheck?.(card.id, row.id, isChecked)}>
                {row.title}
              </Checkbox>
              {row.time &&
                (row.excerpt?.length ? (
                  <RACButton className="socle-cp-at" aria-label={m.companionExcerpt(row.time)} aria-expanded={isOpen} onPress={() => peek.toggle(key)}>
                    {row.time}
                  </RACButton>
                ) : (
                  <span className="socle-cp-at">{row.time}</span>
                ))}
              {isOpen && (
                <blockquote className="socle-cp-excerpt">
                  <Lines lines={row.excerpt ?? []} />
                </blockquote>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

const Lines = ({ lines }: { lines: readonly CompanionLine[] }) =>
  lines.map((line) => (
    <p key={line.id}>
      {line.by && <b>{line.by}</b>}
      {line.text}
    </p>
  ));

function Columns({ columns }: { columns: NonNullable<CompanionCard["columns"]> }) {
  return (
    <div className="socle-cp-columns">
      {columns.map((column) => (
        <section key={column.title} aria-label={column.title}>
          <h3>{column.title}</h3>
          <Lines lines={column.lines} />
        </section>
      ))}
    </div>
  );
}

/** Le contenu, à sa forme. Sans `grow`, dans la liste : la ligne dépliée montre tout, sans « Tout voir ». */
function Content({ card, grow, stack, peek }: { card: CompanionCard; grow?: Grow; stack: CompanionStack; peek: Peek }) {
  const only = card.files?.length === 1 ? card.files[0] : undefined;
  return (
    <>
      {card.items && card.items.length > 0 && !card.hasItemChoice && (
        <ul className="socle-cp-lines">
          {card.items.map((item) => (
            <li key={item.id}>
              <b>{item.title}</b>
              {item.detail && <span>{item.detail}</span>}
            </li>
          ))}
        </ul>
      )}
      {card.text &&
        (grow ? (
          <Read kind={card.isWhole ? "whole" : "preview"} text={card.text} grow={grow}>
            {card.text}
          </Read>
        ) : (
          // biome-ignore lint/a11y/noNoninteractiveTabindex: une réponse longue défile, lue au clavier.
          <div className="socle-cp-body" data-whole={card.isWhole || undefined} {...(card.isWhole ? { tabIndex: 0 } : {})}>
            {card.text}
          </div>
        ))}
      {card.content &&
        (grow ? (
          <Read kind={card.isBrief ? "preview" : "whole"} isRich grow={grow}>
            {card.content}
          </Read>
        ) : (
          // biome-ignore lint/a11y/noNoninteractiveTabindex: zone qui défile, lue au clavier.
          <div className="socle-cp-body" data-rich="" data-whole={card.isBrief ? undefined : ""} tabIndex={0}>
            {card.content}
          </div>
        ))}
      {card.code &&
        (grow ? (
          <Read kind="code" text={card.code} grow={grow}>
            {card.code}
          </Read>
        ) : (
          <code className="socle-cp-code">{card.code}</code>
        ))}
      {card.items && card.items.length > 0 && card.hasItemChoice && (
        <div className="socle-cp-picks">
          {card.items.map((item) => (
            <RACButton key={item.id} className="socle-cp-pick" isDisabled={card.isBusy ?? false} onPress={() => stack.onItem?.(card.id, item.id)}>
              {item.number !== undefined && <b>{item.number}</b>}
              <span>
                {item.title}
                {item.detail && <small>{item.detail}</small>}
              </span>
              {item.status && <b>{item.status}</b>}
            </RACButton>
          ))}
        </div>
      )}
      {card.images && card.images.length > 0 && (
        <div className="socle-cp-images">
          {card.images.map((image) => (
            <img key={image.id} src={image.src} alt={image.alt} draggable={false} />
          ))}
        </div>
      )}
      {only && (
        <div className="socle-cp-file">
          <Thumb file={only} />
          <FileName file={only} />
        </div>
      )}
      {card.steps && card.steps.length > 0 && <Steps steps={card.steps} />}
      {card.checklist && <Checklist card={card} stack={stack} peek={peek} />}
      {card.columns && card.columns.length > 0 && <Columns columns={card.columns} />}
    </>
  );
}

/** Sous le contenu : un choix en avant, le reste en liens, puis « Ouvrir » et les icônes. Une ligne, ou plusieurs s’il le faut. */
function Foot({ card, done, stack, grow }: { card: CompanionCard; done: string | undefined; stack: CompanionStack; grow?: Grow }) {
  const m = useMessages();
  const [asked, setAsked] = useState<string | null>(null);
  const [text, setText] = useState(card.field?.value ?? "");
  // Une note revenue d'un envoi raté reprend sa place.
  const [value, setValue] = useState(card.field?.value);
  if (value !== card.field?.value) {
    setValue(card.field?.value);
    if (card.field?.value) setText(card.field.value);
  }
  const field = useRef<HTMLInputElement>(null);
  const isWriting = asked !== null;
  useEffect(() => {
    if (isWriting) field.current?.focus({ preventScroll: true });
  }, [isWriting]);
  if (done)
    return (
      <div className="socle-cp-done" role="status">
        <Check />
        {done}
      </div>
    );
  const { answers = [], tools = [] } = card;
  // Agrandie, la carte à juger montre le champ de la note ouvert.
  const note = grow?.isOpen && card.isGrowable && card.field?.send ? answers.find((answer) => answer.hasField) : undefined;
  const writing = asked ?? note?.id ?? null;
  const send = () => {
    if (writing === null || !text.trim() || card.isBusy) return;
    stack.onReply?.(card.id, writing, text.trim());
    setText("");
    setAsked(null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    // Les touches de la pile (←, 1, V) sont des lettres ici.
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      if (asked !== null) setAsked(null);
      else grow?.onToggle();
    } else if (event.key === "Enter" && text.trim()) {
      event.preventDefault();
      send();
    }
  };
  const input = writing !== null && (
    <input
      ref={field}
      value={text}
      aria-label={card.field?.label ?? m.floatingMessage}
      placeholder={card.field?.placeholder ?? m.companionReplyHint}
      onChange={(event) => setText(event.currentTarget.value)}
      onKeyDown={onKeyDown}
      // Agrandie, le champ est là d'avance : l'app ne donne le clavier qu'à son clic.
      {...(asked === null ? { onPointerDown: () => stack.onField?.(card.id) } : {})}
    />
  );
  if (note) {
    const skip = answers.find((answer) => answer.isPrimary && !answer.hasField);
    return (
      <div className="socle-cp-note">
        {input}
        <div className="socle-cp-foot">
          <RACButton className="socle-cp-reply" data-primary isDisabled={!text.trim() || (card.isBusy ?? false)} onPress={send}>
            {card.field?.send}
          </RACButton>
          {skip && (
            <RACButton className="socle-cp-reply" isDisabled={(skip.isDisabled || card.isBusy) ?? false} onPress={() => stack.onAnswer?.(card.id, skip.id)}>
              {card.field?.skip ?? skip.label}
            </RACButton>
          )}
          <RACButton className="socle-cp-reply socle-cp-open" onPress={() => grow?.onToggle()}>
            {m.companionShowLess}
          </RACButton>
        </div>
      </div>
    );
  }
  if (asked !== null) return <div className="socle-cp-foot">{input}</div>;
  const only = card.files?.length === 1 ? card.files[0] : undefined;
  if (!answers.length && !tools.length && !only?.tools?.length) return null;
  const replies = answers.map((answer) => (
    <RACButton
      key={answer.id}
      data-primary={answer.isPrimary || undefined}
      data-choice={answer.isChoice || undefined}
      isDisabled={(answer.isDisabled || card.isBusy) ?? false}
      className={cx("socle-cp-reply", answer.isOpener && "socle-cp-open")}
      onPress={() => {
        if (answer.isOpener) return card.isGrowable && grow ? grow.onToggle() : stack.onOpen?.(card.id);
        if (!answer.hasField) return stack.onAnswer?.(card.id, answer.id);
        setAsked(answer.id);
        stack.onField?.(card.id);
      }}
    >
      {answer.isOpener && grow?.isOpen && card.isGrowable ? m.companionShowLess : answer.label}
    </RACButton>
  ));
  const hasIcons = tools.length > 0 || Boolean(only?.tools?.length);
  const icons = hasIcons && (
    <span className="socle-cp-foot-tools">
      {only?.tools?.map((tool) => (
        <Tool key={tool.id} tool={tool} isDisabled={card.isBusy} onPress={() => stack.onTool?.(card.id, tool.id, only.id)} />
      ))}
      {tools.map((tool) => (
        <Tool key={tool.id} tool={tool} isDisabled={card.isBusy} onPress={() => stack.onTool?.(card.id, tool.id)} />
      ))}
    </span>
  );
  // « Ouvrir » et les icônes vont à droite ensemble : à la ligne aussi (D-887).
  const opener = hasIcons ? answers.findIndex((answer) => answer.isOpener) : -1;
  return (
    <div className="socle-cp-foot" data-bare={!hasIcons || undefined}>
      {opener < 1 ? replies : replies.slice(0, opener)}
      {opener < 1 ? (
        icons
      ) : (
        <span className="socle-cp-foot-end">
          {replies.slice(opener)}
          {icons}
        </span>
      )}
    </div>
  );
}

/** Relue toutes les 30 secondes, seule : le reste de la carte ne se redessine pas. */
function Age({ of }: { of: string | ((now: number) => string) }) {
  const [now, setNow] = useState(Date.now);
  const isLive = typeof of === "function";
  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [isLive]);
  return <time>{isLive ? of(now) : of}</time>;
}

function Close({ onPress }: { onPress: () => void }) {
  const m = useMessages();
  return (
    <RACButton className="socle-cp-tool socle-cp-x" aria-label={m.floatingClose} onPress={onPress}>
      <X />
    </RACButton>
  );
}

const nameOf = (card: CompanionCard) => [[card.by, card.meta ?? card.subject ?? card.action].filter(Boolean).join(" · "), card.title].filter(Boolean).join(". ");

interface CardProps {
  card: CompanionCard;
  /** 0 : devant. */
  rank: number;
  isLeaving?: boolean | undefined;
  done?: string | undefined;
  stack: CompanionStack;
  onClose: () => void;
  onHeight?: ((height: number) => void) | undefined;
  /** Agrandie : « Tout voir » a été demandé. */
  isOpen: boolean;
  onToggle: () => void;
  peek: Peek;
}

/** « by · action », ou « by  meta ». */
const Said = ({ card }: { card: CompanionCard }) => (
  <>
    <b>{card.by}</b>
    {card.meta ? <span className="socle-cp-meta">{card.meta}</span> : (card.subject ?? card.action) && ` · ${card.subject ?? card.action}`}
  </>
);

function Card({ card, rank, isLeaving, done, stack, onClose, onHeight, isOpen, onToggle, peek }: CardProps) {
  const node = useRef<HTMLElement>(null);
  const isFront = rank === 0 && !isLeaving;
  // Celles de derrière prennent la hauteur de celle de devant : seul leur bord dépasse.
  useLayoutEffect(() => {
    const shape = node.current;
    if (!shape || !isFront || !onHeight) return;
    const read = () => onHeight(shape.offsetHeight);
    read();
    const watcher = new ResizeObserver(read);
    watcher.observe(shape);
    return () => watcher.disconnect();
  }, [isFront, onHeight]);
  const files = card.files && card.files.length > 1 ? card.files : undefined;
  return (
    <article
      ref={node}
      data-cp-area={isFront ? "" : undefined}
      data-leaving={isLeaving || undefined}
      data-rank={Math.min(rank, 3)}
      data-grown={isOpen || undefined}
      inert={!isFront}
      aria-label={nameOf(card)}
      className="socle-cp-card"
    >
      <div className="socle-cp-main">
        <span className="socle-cp-who">
          <Avatar card={card} />
          <span>
            <Said card={card} />
          </span>
          {card.time && <Age of={card.time} />}
        </span>
        {card.request && <p className="socle-cp-request">{card.request}</p>}
        {card.preview && card.preview.length > 0 && <Preview card={card} isOpen={isOpen && (card.isGrowable ?? false)} onOpen={() => (card.isGrowable ? onToggle() : stack.onOpen?.(card.id))} />}
        {card.title && <p className="socle-cp-heading">{card.title}</p>}
        <Content card={card} grow={{ isOpen, onToggle }} stack={stack} peek={peek} />
        {card.problem && (
          <p className="socle-cp-problem" role="alert">
            {card.problem}
          </p>
        )}
      </div>
      {files && (
        <ul className="socle-cp-files">
          {files.map((file) => (
            <li key={file.id}>
              <Thumb file={file} isSmall />
              <FileName file={file} />
              <span className="socle-cp-foot-tools">
                {file.tools?.map((tool) => (
                  <Tool key={tool.id} tool={tool} isDisabled={card.isBusy} onPress={() => stack.onTool?.(card.id, tool.id, file.id)} />
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Foot card={card} done={done} stack={stack} grow={{ isOpen, onToggle }} />
      <Close onPress={onClose} />
    </article>
  );
}

function Row({ card, isLeaving, done, isOpen, onOpen, stack, peek }: { card: CompanionCard; isLeaving: boolean; done: string | undefined; isOpen: boolean; onOpen: () => void; stack: CompanionStack; peek: Peek }) {
  const files = card.files && card.files.length > 1 ? card.files : undefined;
  return (
    <article className="socle-cp-row" data-leaving={isLeaving || undefined} data-open={isOpen || undefined} inert={isLeaving} aria-label={nameOf(card)}>
      <RACButton className="socle-cp-row-head" aria-expanded={isOpen} onPress={onOpen}>
        <Avatar card={card} />
        <span>
          <small>
            {card.subject ? (
              <span className="socle-cp-row-subject">
                <b>{card.subject}</b>
              </span>
            ) : (
              <span>
                <Said card={card} />
              </span>
            )}
            {card.time && <Age of={card.time} />}
          </small>
          <span className="socle-cp-heading" data-said={card.subject ? "" : undefined}>
            {(card.subject ? card.line : undefined) ?? card.title ?? card.text}
          </span>
        </span>
      </RACButton>
      {isOpen && (
        <div className="socle-cp-row-body">
          {card.request && <p className="socle-cp-request">{card.request}</p>}
          {card.preview && card.preview.length > 0 && <Preview card={card} isOpen={false} onOpen={() => stack.onOpen?.(card.id)} />}
          <Content card={card} stack={stack} peek={peek} />
          {card.problem && (
            <p className="socle-cp-problem" role="alert">
              {card.problem}
            </p>
          )}
          {files?.map((file) => (
            <div key={file.id} className="socle-cp-file">
              <Thumb file={file} isSmall />
              <FileName file={file} />
              <span className="socle-cp-foot-tools">
                {file.tools?.map((tool) => (
                  <Tool key={tool.id} tool={tool} isDisabled={card.isBusy} onPress={() => stack.onTool?.(card.id, tool.id, file.id)} />
                ))}
              </span>
            </div>
          ))}
        </div>
      )}
      {(isOpen || done) && <Foot card={card} done={done} stack={stack} />}
      <Close onPress={() => stack.onClose?.(card.id)} />
    </article>
  );
}

/** Une carte qui n'est plus dans l'app, et reste le temps de sa sortie. */
interface Gone {
  card: CompanionCard;
  /** Son rang dans la pile, avant. */
  at: number;
  done: string | undefined;
}

/** Garde les cartes qui partent : « C'est noté » d'abord, puis la sortie. */
function useDepartures(cards: readonly CompanionCard[], answered: string | undefined, isStill: boolean) {
  const [before, setBefore] = useState(cards);
  const [gone, setGone] = useState<readonly Gone[]>([]);
  const [leaving, setLeaving] = useState<ReadonlySet<string>>(new Set());
  if (before !== cards) {
    setBefore(cards);
    const here = new Set(cards.map((card) => card.id));
    const left = before.flatMap((card, at): Gone[] => (here.has(card.id) ? [] : [{ card, at, done: answered?.startsWith(`${card.id}\n`) ? answered.slice(card.id.length + 1) || undefined : undefined }]));
    const back = gone.some(({ card }) => here.has(card.id));
    if (left.length || back) {
      setGone(isStill ? [] : [...gone.filter(({ card }) => !here.has(card.id)), ...left]);
      setLeaving(new Set([...leaving].filter((id) => !here.has(id))));
    }
  }
  const waits = gone.find(({ card, done }) => done && !leaving.has(card.id))?.card.id;
  const exits = gone.filter(({ card, done }) => !done || leaving.has(card.id)).map(({ card }) => card.id).join("\n");
  useEffect(() => {
    if (!waits) return;
    const id = window.setTimeout(() => setLeaving((known) => new Set([...known, waits])), DONE_MS);
    return () => window.clearTimeout(id);
  }, [waits]);
  useEffect(() => {
    if (!exits) return;
    const ids = new Set(exits.split("\n"));
    const id = window.setTimeout(() => setGone((known) => known.filter(({ card }) => !ids.has(card.id))), LEAVE_MS);
    return () => window.clearTimeout(id);
  }, [exits]);
  return { gone, isLeaving: (id: string) => exits.split("\n").includes(id) };
}

interface Shown {
  card: CompanionCard;
  isLeaving: boolean;
  done: string | undefined;
}

/** La pile, la liste, ou la carte d'un agent. `left` et `edge` : sa place, à côté de la barre. */
interface StackProps {
  stack: CompanionStack;
  left: number;
  width: number;
  /** La place d'une carte agrandie : 560 px de large au plus. */
  fullLeft: number;
  fullWidth: number;
  /** La place d'une carte large (`isWide`) : 440 px au plus. */
  wideLeft: number;
  wideWidth: number;
  /** Hauteur d'une carte, au plus : jusqu'à 12 px du bord opposé à la barre. */
  room: string;
  edge: CSSProperties;
  originX: number;
  side: "bottom" | "top";
  isStill: boolean;
  onShown: () => void;
}

export const Stack = memo(function Stack({ stack, left, width, fullLeft, fullWidth, wideLeft, wideWidth, room, edge, originX, side, isStill, onShown }: StackProps) {
  const m = useMessages();
  const root = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(150);
  const [opened, setOpened] = useState<string | null>(null);
  const [peeked, setPeeked] = useState<ReadonlySet<string>>(new Set());
  const peek: Peek = {
    open: peeked,
    toggle: (key) =>
      setPeeked((known) => {
        const next = new Set(known);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
  };
  // La dernière réponse donnée : « carte \n ce qu'on dit d'elle ». Lue quand la carte part.
  const [answered, setAnswered] = useState<string>();
  const { cards, agent, isList = false, hasKeyboard = false } = stack;
  const { gone, isLeaving } = useDepartures(cards, answered, isStill);
  const isShown = stack.isOpen || gone.some(({ done }) => done);
  // Repliée, elle ne reste pas montée.
  const [isFolded, setFolded] = useState(!isShown);
  if (isShown && isFolded) setFolded(false);
  useEffect(() => {
    if (isShown) return;
    const id = window.setTimeout(() => setFolded(true), isStill ? 0 : LEAVE_MS + 40);
    return () => window.clearTimeout(id);
  }, [isShown, isStill]);
  // La carte de l'agent, tant qu'elle se replie.
  const [lastAgent, setLastAgent] = useState(agent);
  if (stack.isOpen && lastAgent !== agent) setLastAgent(agent);
  const plan = stack.isOpen ? agent : lastAgent;

  const all: Shown[] = cards.map((card) => ({ card, isLeaving: false, done: undefined }));
  for (const { card, at, done } of [...gone].sort((a, b) => a.at - b.at)) all.splice(Math.min(at, all.length), 0, { card, isLeaving: isLeaving(card.id), done });
  const ranked = all.filter((one) => !one.isLeaving);
  const said = ranked.findIndex((one) => one.done);
  const front = Math.max(0, said >= 0 ? said : ranked.findIndex((one) => one.card.id === stack.front));
  const current = said >= 0 ? undefined : ranked[front]?.card;

  const acting: CompanionStack = {
    ...stack,
    onAnswer: (card, answer) => {
      setAnswered(`${card}\n${cards.find((one) => one.id === card)?.answers?.find((one) => one.id === answer)?.done ?? ""}`);
      stack.onAnswer?.(card, answer);
    },
    onReply: (card, answer, text) => {
      setAnswered(`${card}\n${cards.find((one) => one.id === card)?.answers?.find((one) => one.id === answer)?.done ?? ""}`);
      stack.onReply?.(card, answer, text);
    },
    onClose: (card) => {
      setAnswered(undefined);
      stack.onClose?.(card);
    },
  };

  // Une seule carte agrandie, celle de devant : une autre s'ouvre réduite.
  const frontId = plan?.card.id ?? ranked[front]?.card.id;
  const [grown, setGrown] = useState<string | null>(null);
  if (grown !== null && (grown !== frontId || isList || isFolded)) setGrown(null);
  const isGrown = grown !== null && grown === frontId && !isList;
  const toggle = (id: string) => setGrown((known) => (known === id ? null : id));
  const isWide = !isList && !isGrown && ((plan?.card ?? ranked[front]?.card)?.isWide ?? false);
  const atLeft = isGrown ? fullLeft : isWide ? wideLeft : left;

  // Le clavier, quand la fenêtre l'a : le focus suit la carte de devant, sans quitter un champ ouvert.
  const currentId = plan?.card.id ?? current?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: une autre carte devant emporte le focus de la précédente.
  useEffect(() => {
    const node = root.current;
    if (!node || !hasKeyboard || !stack.isOpen) return;
    // Un bouton de la carte passée derrière (`inert`) ne garde pas le clavier.
    if (!node.contains(document.activeElement) || document.activeElement?.closest("[inert]")) node.focus({ preventScroll: true });
  }, [hasKeyboard, stack.isOpen, currentId]);
  // Une carte de plus, une de moins : les zones de la souris changent.
  const shape = `${isShown} ${currentId} ${isList} ${opened} ${all.length} ${grown} ${isWide} ${peeked.size}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: la forme change, les zones aussi.
  useLayoutEffect(onShown, [shape, onShown]);

  const go = (by: number) => {
    const next = cards[(cards.findIndex((card) => card.id === current?.id) + by + cards.length) % cards.length];
    if (next) stack.onFront?.(next.id);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const card = plan?.card ?? current;
    if (card && (card.checklist || card.columns)) {
      // Entrée sur une case fait ce qui est coché.
      if (event.key === "Enter" && target.closest(".socle-cp-checks") && target.closest("input")) {
        const answer = card.answers?.find((one) => one.isPrimary);
        if (answer && !answer.isDisabled && !card.isBusy) acting.onAnswer?.(card.id, answer.id);
        event.preventDefault();
        return;
      }
      // Échap ferme les passages, puis fait le geste « escape » de la carte, sinon la ferme.
      if (event.key === "Escape") {
        event.preventDefault();
        const open = card.checklist?.rows.map((row) => peekKey(card.id, row.id)).filter((key) => peeked.has(key)) ?? [];
        const back = card.tools?.find((one) => one.shortcut === "escape");
        if (open.length) setPeeked(new Set([...peeked].filter((key) => !open.includes(key))));
        else if (back) stack.onTool?.(card.id, back.id);
        else acting.onClose?.(card.id);
        return;
      }
    }
    // Une case garde Suppr et les flèches de la pile ; un champ garde ses lettres.
    if (target.closest('input:not([type="checkbox"]), textarea')) return;
    const isDelete = event.key === "Delete" || event.key === "Backspace";
    if (isDelete && event.shiftKey) stack.onCloseAll?.();
    else if (!card) return;
    else if (isDelete) acting.onClose?.(card.id);
    else if (!plan && !isList && cards.length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) go(event.key === "ArrowLeft" ? -1 : 1);
    else if (isList && !plan) return;
    else if (/^[1-9]$/.test(event.key)) {
      const rank = Number(event.key);
      const item = card.hasItemChoice ? card.items?.find((one, i) => (one.number ?? i + 1) === rank) : undefined;
      const answer = card.answers?.filter((one) => !one.isOpener)[rank - 1];
      if (card.isBusy) return;
      if (item) stack.onItem?.(card.id, item.id);
      else if (answer && !answer.isDisabled && !answer.hasField) acting.onAnswer?.(card.id, answer.id);
      else return;
    } else {
      const key = event.key.toLowerCase();
      const only = card.files?.length === 1 ? card.files[0] : undefined;
      const ofFile = only?.tools?.find((tool) => tool.shortcut === key);
      const tool = ofFile ?? card.tools?.find((one) => one.shortcut === key);
      // « T » : « Tout voir » et « Réduire », si la carte les montre et qu'aucun geste n'a la lettre.
      if (!tool && key === "t" && !isList && root.current?.querySelector('.socle-cp-card[data-rank="0"]:not([data-leaving]) .socle-cp-more')) {
        event.preventDefault();
        toggle(card.id);
        return;
      }
      if (!tool || card.isBusy) return;
      stack.onTool?.(card.id, tool.id, ...(ofFile && only ? [only.id] : []));
    }
    event.preventDefault();
  };

  const count = ranked.length;
  if (isFolded) return null;
  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label={plan ? nameOf(plan.card) : m.companionStack}
      data-leaving={isShown ? undefined : ""}
      inert={!isShown}
      className="socle-cp-stack"
      style={{ left: atLeft, width: isGrown ? fullWidth : isWide ? wideWidth : width, ...edge, "--cp-h": `${height}px`, "--cp-room": room, "--cp-dir": side === "top" ? 1 : -1, "--cp-ox": `${originX - atLeft}px` } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      {plan ? (
        <Card key={plan.card.id} card={plan.card} rank={0} stack={stack} onClose={() => stack.onClose?.(plan.card.id)} onHeight={setHeight} isOpen={grown === plan.card.id} onToggle={() => toggle(plan.card.id)} peek={peek} />
      ) : isList ? (
        <div data-cp-area="" className="socle-cp-list">
          {all.map((one) => (
            <Row key={one.card.id} {...one} isOpen={opened === one.card.id} onOpen={() => setOpened(opened === one.card.id ? null : one.card.id)} stack={acting} peek={peek} />
          ))}
        </div>
      ) : (
        all.map((one) => {
          const rank = one.isLeaving ? 0 : (ranked.indexOf(one) - front + count) % count;
          // Trois se voient. La précédente reste montée : elle revient d'un geste.
          if (rank > 3 && rank !== count - 1) return null;
          return <Card key={one.card.id} {...one} rank={rank} stack={acting} onClose={() => acting.onClose?.(one.card.id)} onHeight={setHeight} isOpen={grown === one.card.id} onToggle={() => toggle(one.card.id)} peek={peek} />;
        })
      )}
    </section>
  );
});

/** Largeur du compte et de ses gestes, dans la barre, avant d'être mesurée : au large, serré (« Tout fermer » devient une icône), ou une seule carte. */
export const NAV = { wide: 216, tight: 144, single: 76 } as const;
/** L'air autour d'elle : à gauche, et avant le trait des agents. */
export const NAV_PAD = 10;

/** Le nombre qui ouvre la phrase est en gras : « **1** sur 3 ». */
function Count({ text }: { text: string }) {
  const number = /^\d+/.exec(text)?.[0] ?? "";
  return (
    <span>
      <b>{number}</b>
      {text.slice(number.length)}
    </span>
  );
}

/** « 1 sur 3 », ‹ ›, « Tout fermer ». Le compte ouvre la liste. */
export const StackNav = memo(function StackNav({ stack, isTight = false, onWidth }: { stack: CompanionStack; isTight?: boolean; onWidth?: (width: number) => void }) {
  const m = useMessages();
  const { cards, isList = false } = stack;
  const count = cards.length;
  const root = useRef<HTMLDivElement>(null);
  // Sa largeur dépend de la langue, de la police et du nombre : la pastille prend la sienne.
  useLayoutEffect(() => {
    const shape = root.current;
    if (!shape || !onWidth) return;
    const read = () => onWidth(shape.offsetWidth);
    read();
    const watcher = new ResizeObserver(read);
    watcher.observe(shape);
    return () => watcher.disconnect();
  }, [onWidth, count]);
  if (count === 0) return null;
  const at = Math.max(0, cards.findIndex((card) => card.id === stack.front));
  const go = (by: number) => {
    const next = cards[(at + by + count) % count];
    if (next) stack.onFront?.(next.id);
  };
  const isRanked = !isList && count > 1;
  const label = isRanked ? m.companionList : m.companionBack;
  const said = isRanked ? m.companionRank(at + 1, count) : m.companionToSee(count);
  return (
    <div ref={root} role="group" aria-label={m.companionStack} className="socle-cp-nav">
      {count > 1 || stack.agent ? (
        <span title={label} style={{ display: "inline-flex" }}>
          <RACButton className="socle-cp-nav-text" aria-label={`${said}, ${label}`} onPress={() => stack.onList?.(isRanked)}>
            <Count text={said} />
          </RACButton>
        </span>
      ) : (
        <span className="socle-cp-nav-text">
          <Count text={said} />
        </span>
      )}
      {isRanked && (
        <>
          <RACButton className="socle-cp-nav-arrow" aria-label={m.companionPrevious} onPress={() => go(-1)}>
            <ChevronLeft />
          </RACButton>
          <RACButton className="socle-cp-nav-arrow" aria-label={m.companionNext} onPress={() => go(1)}>
            <ChevronRight />
          </RACButton>
        </>
      )}
      {count > 1 &&
        (isTight ? (
          <span title={m.companionCloseAll} style={{ display: "inline-flex" }}>
            <RACButton className="socle-cp-nav-arrow" aria-label={m.companionCloseAll} {...(stack.onCloseAll ? { onPress: stack.onCloseAll } : {})}>
              <ListX />
            </RACButton>
          </span>
        ) : (
          <RACButton className="socle-cp-nav-text" {...(stack.onCloseAll ? { onPress: stack.onCloseAll } : {})}>
            {m.companionCloseAll}
          </RACButton>
        ))}
    </div>
  );
});

Card.displayName = "Companion.Card";
Row.displayName = "Companion.Row";
Stack.displayName = "Companion.Stack";
StackNav.displayName = "Companion.StackNav";
Foot.displayName = "Companion.Foot";
Content.displayName = "Companion.Content";
Checklist.displayName = "Companion.Checklist";
Lines.displayName = "Companion.Lines";
Columns.displayName = "Companion.Columns";
Said.displayName = "Companion.Said";
Preview.displayName = "Companion.Preview";
Avatar.displayName = "Companion.Avatar";
Tool.displayName = "Companion.CardTool";
Thumb.displayName = "Companion.Thumb";
FileName.displayName = "Companion.FileName";
Steps.displayName = "Companion.Steps";
Count.displayName = "Companion.Count";
Age.displayName = "Companion.Age";
Close.displayName = "Companion.Close";
