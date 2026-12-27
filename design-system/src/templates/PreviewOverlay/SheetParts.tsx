/* Les parties d'une feuille du calque (D-867) : pli, ligne de message, en-tête de message, pièces jointes. */
import { type MemoExoticComponent, type ReactNode, memo, useId, useState, useContext } from "react";
import { Avatar } from "../../components/Avatar/Avatar";
import { DescriptionList } from "../../components/DescriptionList/DescriptionList";
import { fileKindOf } from "../../components/FileThumbnail/fileKind";
import { ChevronRight, FileImage, FileSpreadsheet, FileText } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { AskTitle } from "./PreviewAsk";
import type { PreviewSheet, SheetEarlier, SheetExtra, SheetFile, SheetMessage, SheetPerson } from "./sheetTypes";

const button = cx("socle-sheet-button", nativeFocusRing);

/** Un pli qui s'ouvre doucement. Son contenu se monte à la première ouverture, puis reste. */
function Fold({ id, isOpen, children }: { id: string; isOpen: boolean; children: ReactNode }) {
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen && !wasOpen) setWasOpen(true);
  return (
    <div id={id} data-open={isOpen || undefined} inert={!isOpen} className="socle-sheet-fold">
      <div>{(isOpen || wasOpen) && children}</div>
    </div>
  );
}

interface SheetLineProps {
  name: string;
  hasFace?: boolean;
  excerpt: string | undefined;
  date: string | undefined;
  isOpen: boolean;
  controls?: string;
  onPress: () => void;
}

/** Un contenu sur une ligne : qui, ses premiers mots, quand. */
function SheetLineView({
  name,
  hasFace = true,
  excerpt,
  date,
  isOpen,
  controls,
  onPress,
}: SheetLineProps) {
  return (
    <button type="button" aria-expanded={isOpen} aria-controls={controls} onClick={onPress} className={cx(button, "socle-sheet-line")}>
      {hasFace && <Avatar name={name} size="sm" />}
      <span className="socle-sheet-name">{name}</span>
      <span className="socle-sheet-excerpt truncate">{excerpt}</span>
      {date && <span className="socle-sheet-date">{date}</span>}
      <ChevronRight size={14} className="socle-sheet-chevron" aria-hidden />
    </button>
  );
}
export const SheetLine: MemoExoticComponent<(props: SheetLineProps) => ReactNode> = memo(SheetLineView);
SheetLine.displayName = "SheetLine";

function EarlierLine({ earlier }: { earlier: SheetEarlier }) {
  const [isOpen, setOpen] = useState(false);
  const id = useId();
  return (
    <li>
      <SheetLine name={earlier.author} excerpt={isOpen ? undefined : earlier.excerpt} date={earlier.date} isOpen={isOpen} controls={id} onPress={() => setOpen(!isOpen)} />
      <Fold id={id} isOpen={isOpen}>
        <div className="socle-sheet-quoted">{earlier.children}</div>
      </Fold>
    </li>
  );
}

/** Les messages précédents, une ligne chacun. */
function SheetHistoryView({ earlier }: { earlier: readonly SheetEarlier[] }) {
  const m = useMessages();
  return (
    <ul aria-label={m.sheetEarlier} className="socle-sheet-earlier">
      {earlier.map((item) => (
        <EarlierLine key={item.id} earlier={item} />
      ))}
    </ul>
  );
}
export const SheetHistory: MemoExoticComponent<(props: { earlier: readonly SheetEarlier[] }) => ReactNode> = memo(SheetHistoryView);
SheetHistory.displayName = "SheetHistory";

/** Ce qui se replie sous le contenu. */
function SheetMoreView({ extra }: { extra: SheetExtra }) {
  const [isOpen, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-[1.1em]">
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)} className={cx(button, "socle-sheet-more")}>
        {extra.label}
        <ChevronRight size={12} className="socle-sheet-chevron" aria-hidden />
      </button>
      <Fold id={id} isOpen={isOpen}>
        <div className="socle-sheet-small pt-[0.6em]">{extra.children}</div>
      </Fold>
    </div>
  );
}
export const SheetMore: MemoExoticComponent<(props: { extra: SheetExtra }) => ReactNode> = memo(SheetMoreView);
SheetMore.displayName = "SheetMore";

function People({ label, people, hasFaces, areAddressesShown }: { label: string; people: readonly SheetPerson[]; hasFaces: boolean; areAddressesShown: boolean }) {
  return (
    <div className="contents">
      <dt>{label}</dt>
      <dd>
        {people.map((person, index) => (
          <span key={`${index}:${person.address ?? person.name}`} className="socle-sheet-person">
            {hasFaces && <Avatar name={person.name} size="sm" />}
            {person.name}
            {person.address && person.address !== person.name && (areAddressesShown || person.isAddressShown) && <small>{person.address}</small>}
          </span>
        ))}
      </dd>
    </div>
  );
}

/** Un message pas encore parti : chaque destinataire se voit. Les adresses s'ouvrent d'un clic. */
function DraftHeader({ message }: { message: SheetMessage }) {
  const m = useMessages();
  const [isOpen, setOpen] = useState(false);
  const { from, to = [], cc = [], bcc = [] } = message;
  const hidden = [...(from ? [from] : []), ...to, ...cc, ...bcc].some((person) => person.address && person.address !== person.name && !person.isAddressShown);
  const id = useId();
  return (
    <div className="flex items-start gap-2">
      <dl id={id} className="socle-sheet-people">
        {from && <People label={m.sheetFrom} people={[from]} hasFaces={false} areAddressesShown={isOpen} />}
        {to.length > 0 && <People label={m.sheetTo} people={to} hasFaces areAddressesShown={isOpen} />}
        {cc.length > 0 && <People label={m.sheetCc} people={cc} hasFaces={false} areAddressesShown={isOpen} />}
        {bcc.length > 0 && <People label={m.sheetBcc} people={bcc} hasFaces={false} areAddressesShown={isOpen} />}
      </dl>
      {hidden && (
        <button type="button" aria-label={m.sheetAddresses} aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)} className={cx(button, "socle-sheet-toggle")}>
          <ChevronRight size={14} className="socle-sheet-chevron" aria-hidden />
        </button>
      )}
    </div>
  );
}

/** Un message reçu : qui, à qui, quand. L'en-tête entier s'ouvre d'un clic. */
function ReceivedHeader({ message }: { message: SheetMessage }) {
  const m = useMessages();
  const [isOpen, setOpen] = useState(false);
  const id = useId();
  const { from, to = [], cc = [], bcc = [], date, details = [] } = message;
  const name = from?.name ?? "";
  const copies = cc.length + bcc.length;
  const line = (
    <>
      <Avatar name={name} size="md" />
      <span className="min-w-0 flex-1">
        <span className="socle-sheet-name block truncate">{name}</span>
        {/* Seul destinataire : le lecteur sait que c'est lui. */}
        {to.length + copies > 1 && (
          <span className="block truncate text-sm text-fg-2">
            {[to.length > 0 && m.sheetRecipients(to.map((person) => person.name).join(", ")), copies > 0 && m.sheetCopies(copies)].filter(Boolean).join(" · ")}
          </span>
        )}
        {from?.isAddressShown && from.address && from.address !== name && <span className="block truncate text-sm text-fg-2">{from.address}</span>}
      </span>
      {date && <span className="socle-sheet-date">{date}</span>}
    </>
  );
  if (details.length === 0) return <div className="socle-sheet-who">{line}</div>;
  return (
    <>
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)} className={cx(button, "socle-sheet-who")}>
        {line}
        <ChevronRight size={14} className="socle-sheet-chevron" aria-hidden />
      </button>
      <Fold id={id} isOpen={isOpen}>
        <div className="socle-sheet-small pt-[0.8em]">
          <DescriptionList items={details} />
        </div>
      </Fold>
    </>
  );
}

function SheetHeaderView({ sheet }: { sheet: PreviewSheet }) {
  const { title, caption, message, fields = [] } = sheet;
  // Déjà en tête de la fenêtre (D-892).
  const isSaid = useContext(AskTitle) === title;
  return (
    <header {...(message ? { "data-message": "" } : {})} className="socle-sheet-head">
      {message && (message.isDraft ? <DraftHeader message={message} /> : <ReceivedHeader message={message} />)}
      {!isSaid && <h1 className="socle-sheet-title font-heading">{title}</h1>}
      {caption && <p className="m-0 mt-[0.35em] text-sm text-fg-2">{caption}</p>}
      {fields.length > 0 && (
        <dl className="socle-sheet-fields">
          {fields.map((field, index) => (
            <div key={`${index}:${field.label}`}>
              <dt>{field.label}</dt>
              <dd>{field.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}

/** La tête d'une feuille : le message, le titre, la petite ligne, les champs. Elle ne défile pas. */
export const SheetHeader: MemoExoticComponent<(props: { sheet: PreviewSheet }) => ReactNode> = memo(SheetHeaderView);
SheetHeader.displayName = "SheetHeader";

const ICONS = { image: FileImage, sheet: FileSpreadsheet } as const;

/** Les pièces jointes, nom entier et taille. */
function SheetFilesView({ files }: { files: readonly SheetFile[] }) {
  const m = useMessages();
  return (
    <ul aria-label={m.attachmentList} className="socle-sheet-files">
      {files.map((file, index) => {
        const kind = fileKindOf(file.name);
        const Icon = kind in ICONS ? ICONS[kind as keyof typeof ICONS] : FileText;
        return (
          <li key={`${index}:${file.name}`}>
            <Icon size={14} aria-hidden />
            <span>{file.name}</span>
            {file.size && <small>{file.size}</small>}
          </li>
        );
      })}
    </ul>
  );
}
export const SheetFiles: MemoExoticComponent<(props: { files: readonly SheetFile[] }) => ReactNode> = memo(SheetFilesView);
SheetFiles.displayName = "SheetFiles";
