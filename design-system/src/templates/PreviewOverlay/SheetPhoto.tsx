/* Une image seule, sans texte : elle se montre nue, entière, aussi grande que la place le permet (D-720, D-867). */
import { type MemoExoticComponent, type ReactNode, memo, useState } from "react";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { useMessages } from "../../provider/SocleProvider";
import type { PreviewSheet } from "./sheetTypes";
import { SheetImage } from "./SheetImage";

/** Aucun texte à côté de l'image. */
export const isPhoto = (sheet: PreviewSheet) =>
  sheet.image !== undefined && sheet.children == null && !sheet.message && !sheet.fields?.length && !sheet.extras?.length && !sheet.earlier?.length && !sheet.files?.length && !sheet.sources?.items.length;

/** Bien plus haute qu'un écran de téléphone : une page entière. Réduite à l'écran, elle ne se lit plus ; elle défile. */
const TALL = 2.3;

interface SheetPhotoProps {
  sheet: PreviewSheet;
  position: number;
  count: number;
  /** Son nom et sa petite ligne, sous l'image. En présentation, l'étiquette les dit déjà. */
  hasName: boolean;
}

function SheetPhotoView({ sheet, position, count, hasName }: SheetPhotoProps) {
  const m = useMessages();
  const [isTall, setTall] = useState(false);
  const image = sheet.image;
  if (!image) return null;
  const ready = image.src !== undefined && image.status !== "loading" && image.status !== "error";
  return (
    <figure aria-label={sheet.title} aria-posinset={position} aria-setsize={count} data-place="front" className="socle-present-photo m-0">
      {ready ? (
        <div data-sheet-scroll="" data-tall={isTall || undefined} className="socle-present-frame">
          <SheetImage {...image} onSize={(width, height) => setTall(height > width * TALL)} />
        </div>
      ) : image.status === "error" ? (
        <div className="socle-present-box socle-box border border-solid border-line bg-surface-raised text-fg">
          <SheetImage {...image} />
        </div>
      ) : (
        // Sur sa surface : dans une fenêtre transparente, le squelette seul ne se voit pas.
        <div className="socle-present-box socle-box border border-solid border-line bg-surface-raised [&>div]:size-full">
          <SkeletonGroup label={m.imageLoading(image.alt)}>
            <Skeleton shape="rect" width="100%" height="100%" />
          </SkeletonGroup>
        </div>
      )}
      {hasName && (
        <figcaption className="socle-present-name socle-box border border-solid border-line bg-surface-raised text-fg">
          <b className="truncate font-semibold">{sheet.title}</b>
          {sheet.caption && <span className="truncate text-sm text-fg-2">{sheet.caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** Une image seule du calque. */
export const SheetPhoto: MemoExoticComponent<(props: SheetPhotoProps) => ReactNode> = memo(SheetPhotoView);
SheetPhoto.displayName = "SheetPhoto";
