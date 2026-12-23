/*
 * Deux façons de lire des contenus qui vont ensemble (D-866, D-867).
 * `recall` : un contenu à juger au centre ; ceux dont il parle tiennent sur une ligne et s'ouvrent à côté.
 * `list` : une suite de textes, la liste à gauche, la lecture à droite. Spec : PreviewOverlay.spec.md.
 */
import { type MemoExoticComponent, type ReactNode, memo, useEffect, useRef, useState } from "react";
import { Avatar } from "../../components/Avatar/Avatar";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { Sheet, SheetContent } from "./Sheet";
import type { PreviewSheet } from "./sheetTypes";
import { SheetLine } from "./SheetParts";

const nameOf = (sheet: PreviewSheet) => sheet.message?.from?.name ?? sheet.title;

interface SheetsRecallProps {
  main: PreviewSheet;
  recalled: readonly PreviewSheet[];
  /** Le contenu ouvert à côté. */
  openId: string | undefined;
  onOpen: (id: string) => void;
}

function SheetsRecallView({ main, recalled, openId, onOpen }: SheetsRecallProps) {
  const open = recalled.find((sheet) => sheet.id === openId);
  // Le dernier ouvert reste monté : il se referme sans disparaître d'un coup.
  const [lastId, setLastId] = useState(open?.id);
  if (open && open.id !== lastId) setLastId(open.id);
  const aside = open ?? recalled.find((sheet) => sheet.id === lastId);
  const count = recalled.length + 1;
  return (
    <div className="socle-recall" data-open={open ? "" : undefined}>
      <div className="socle-recall-aside">
        {aside && <Sheet key={aside.id} sheet={aside} place={open ? "front" : "aside"} isWide={false} position={recalled.indexOf(aside) + 1} count={count} />}
      </div>
      <Sheet
        sheet={main}
        place="front"
        isWide={false}
        position={count}
        count={count}
        recall={
          <div className="socle-recall-lines">
            {recalled.map((sheet) => (
              <SheetLine
                key={sheet.id}
                name={nameOf(sheet)}
                hasFace={sheet.message?.from !== undefined}
                excerpt={sheet.excerpt}
                date={sheet.message?.date}
                isOpen={sheet.id === openId}
                onPress={() => onOpen(sheet.id === openId ? main.id : sheet.id)}
              />
            ))}
          </div>
        }
      />
    </div>
  );
}

/** Un contenu à juger, et ceux dont il parle sur une ligne (D-866). */
export const SheetsRecall: MemoExoticComponent<(props: SheetsRecallProps) => ReactNode> = memo(SheetsRecallView);
SheetsRecall.displayName = "SheetsRecall";

function ListItem({ sheet, isCurrent, onPick }: { sheet: PreviewSheet; isCurrent: boolean; onPick: (id: string) => void }) {
  const row = useRef<HTMLLIElement>(null);
  // La voix et les flèches changent aussi le contenu lu : sa ligne reste visible.
  useEffect(() => {
    if (isCurrent) row.current?.scrollIntoView({ block: "nearest" });
  }, [isCurrent]);
  const from = sheet.message?.from;
  return (
    <li ref={row}>
      <button type="button" aria-current={isCurrent || undefined} onClick={() => onPick(sheet.id)} className={cx("socle-sheet-button socle-list-item", nativeFocusRing)}>
        {from && <Avatar name={from.name} size="sm" />}
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="socle-sheet-name min-w-0 flex-1 truncate">{from ? from.name : sheet.title}</span>
            {sheet.message?.date && <span className="socle-sheet-date text-xs">{sheet.message.date}</span>}
          </span>
          {from && <span className="block truncate text-sm">{sheet.title}</span>}
          <span className="block truncate text-sm text-fg-2">{sheet.excerpt ?? (typeof sheet.caption === "string" ? sheet.caption : "\u00a0")}</span>
        </span>
      </button>
    </li>
  );
}

interface SheetsListProps {
  sheets: readonly PreviewSheet[];
  front: number;
  onPick: (id: string) => void;
}

function SheetsListView({ sheets, front, onPick }: SheetsListProps) {
  const m = useMessages();
  const sheet = sheets[front];
  if (!sheet) return null;
  return (
    <div className="socle-sheet socle-sheet-list socle-box border border-solid border-line bg-surface-raised text-md text-fg forced-colors:border-[CanvasText]">
      <ul aria-label={m.sheetItems} className="socle-list">
        {sheets.map((item, index) => (
          <ListItem key={item.id} sheet={item} isCurrent={index === front} onPick={onPick} />
        ))}
      </ul>
      <article key={sheet.id} aria-label={sheet.title} aria-posinset={front + 1} aria-setsize={sheets.length} data-place="front" className="socle-list-reading">
        <SheetContent sheet={sheet} />
      </article>
    </div>
  );
}

/** Une suite de textes : la liste à gauche, un seul contenu à droite (D-867). */
export const SheetsList: MemoExoticComponent<(props: SheetsListProps) => ReactNode> = memo(SheetsListView);
SheetsList.displayName = "SheetsList";
