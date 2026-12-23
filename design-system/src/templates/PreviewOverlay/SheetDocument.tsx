/* Un document à lire en grand (D-876) : ses pages défilent sans barre d'outils ; un classeur garde ses feuilles en onglets. */
import { type MemoExoticComponent, memo, type ReactNode, useRef, useState } from "react";
import { OfficePages, ROW_HEIGHT, SheetGrid, sheetWidth } from "../../components/DocumentViewer/OfficeView";
import type { OpenedDocument } from "../../components/DocumentViewer/openDocument";
import { PdfPage } from "../../components/DocumentViewer/PdfPage";
import type { SheetData } from "../../components/DocumentViewer/office";
import { Tabs } from "../../components/Tabs/Tabs";
import { useMessages } from "../../provider/SocleProvider";
import { deckOf, useRoom } from "./useSheetDocument";

/** Largeur de lecture d'une page en hauteur, en `em` : au-delà, les lignes sont trop longues. */
const READING_EM = 56;
/** Le texte d'une grille est à 13 px : elle suit la taille de lecture de l'écran, sans descendre sous 70 %. */
const GRID_PX = 13;
const GRID_MIN = 0.7;
/** Un petit tableau grandit jusqu'à remplir la place, au plus de ce facteur sur la taille de lecture (D-877). */
const GRID_GROWS = 1.8;
/** La barre des onglets, et l'air autour d'un petit tableau. */
const TABS_PX = 48;
const AIR = 0.94;
const ignore = () => {};

interface SheetDocumentProps {
  opened: OpenedDocument;
  title: string;
}

/** Pages d'un PDF ou d'un document Word, l'une sous l'autre. */
function Pages({ opened, title }: SheetDocumentProps) {
  const m = useMessages();
  const zone = useRef<HTMLDivElement>(null);
  const room = useRoom(zone);
  const { pdf, office } = opened;
  const width = pdf ? Math.max(...pdf.sizes.map((size) => size.width)) : (office?.width ?? 1);
  const height = pdf ? Math.max(...pdf.sizes.map((size) => size.height)) : (office?.height ?? 1);
  // Des diapositives se voient entières ; une page de texte prend la largeur de lecture.
  const scale = !room ? 1 : deckOf(opened) ? Math.min(room.width / width, room.height / height) : Math.min(room.width, READING_EM * room.em) / width;
  const count = pdf?.sizes.length ?? office?.pageCount ?? 1;
  return (
    <div ref={zone} role="document" aria-label={m.documentPages(title, count)} data-place="front" data-sheet-scroll="" className="socle-present-pages">
      {room && pdf?.sizes.map((size, index) => <PdfPage key={index} document={pdf.document} number={index + 1} size={size} scale={scale} root={zone} />)}
      {room && office && <OfficePages document={office} scale={scale} onPages={ignore} />}
    </div>
  );
}

/** Un classeur ou un CSV : la grille, et ses feuilles en onglets. */
function Workbook({ sheets, title }: { sheets: readonly SheetData[]; title: string }) {
  const m = useMessages();
  const frame = useRef<HTMLDivElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const room = useRoom(frame);
  const [chosen, setChosen] = useState(0);
  const sheet = sheets[Math.min(chosen, sheets.length - 1)];
  const natural = sheet ? sheetWidth(sheet) : 0;
  const reading = room ? room.em / GRID_PX : 1;
  // En-tête compris ; un grand classeur ne tient pas en hauteur : il garde sa taille et défile.
  const tall = ((sheet?.rows.length ?? 0) + 1) * ROW_HEIGHT;
  const fits = room && natural ? AIR * Math.min(room.width / natural, (room.height - (sheets.length > 1 ? TABS_PX : 0)) / tall) : 0;
  const scale = !room || !natural ? reading : fits > reading ? Math.min(fits, reading * GRID_GROWS) : Math.min(reading, Math.max(GRID_MIN, room.width / natural));
  return (
    <div ref={frame} className="socle-present-room">
      <article aria-label={title} data-place="front" className="socle-sheet socle-present-book socle-box border border-solid border-line bg-surface-raised text-fg">
        <div ref={zone} data-sheet-scroll="" className="min-h-0 flex-1 overflow-auto">
          {room && sheet && sheet.rows.length > 0 && <SheetGrid key={chosen} sheet={sheet} scale={scale} root={zone} />}
        </div>
        {sheets.length > 1 && (
          <div className="flex-none border-0 border-t border-solid border-line px-2 py-1">
            <Tabs
              placement="content"
              pageTitle={m.sheetList}
              items={sheets.map((item, index) => ({ id: String(index), label: item.name }))}
              selectedId={String(chosen)}
              onSelectionChange={(id) => setChosen(Number(id))}
            />
          </div>
        )}
      </article>
    </div>
  );
}

function SheetDocumentView({ opened, title }: SheetDocumentProps) {
  return opened.sheets ? <Workbook sheets={opened.sheets} title={title} /> : <Pages opened={opened} title={title} />;
}

/** Un document qui se lit en défilant. */
export const SheetDocument: MemoExoticComponent<(props: SheetDocumentProps) => ReactNode> = memo(SheetDocumentView);
SheetDocument.displayName = "SheetDocument";
