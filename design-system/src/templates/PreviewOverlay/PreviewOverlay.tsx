/*
 * Calque d'aperçu plein écran, pour une fenêtre transparente sans bordure (D-687). Spec : PreviewOverlay.spec.md.
 * Le fond reste transparent : le flou de ce qui est derrière vient de l'effet natif de la fenêtre (vibrancy sous
 * macOS, Acrylic sous Windows), jamais d'un filtre CSS. Une feuille centrée montre le contenu ; la pastille d'action
 * (FloatingPill) se pose en bas. Avec `image` (une maquette, une capture), la feuille s'élargit et la montre en entier
 * (D-712). Avec `sheets`, plusieurs contenus sans bouton, côte à côte ou en pile (D-718).
 */
import { type KeyboardEvent, type MemoExoticComponent, type ReactNode, memo, useId } from "react";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { PreviewSheets, type PreviewSheetsProps } from "./PreviewSheets";
import { type PreviewOverlayImage, SheetImage } from "./SheetImage";

export type { SheetNarration } from "./PresentNarration";
export type { PreviewSheetsProps } from "./PreviewSheets";
export type { SheetAsk } from "./PreviewAsk";
export type { PreviewSheet, SheetEarlier, SheetExtra, SheetFile, SheetMessage, SheetPerson } from "./sheetTypes";
export type { SheetDocumentSource, SheetFileView, SheetGesture, SheetMediaSource } from "./sheetFile";
export type { PreviewOverlayImage } from "./SheetImage";
export type { SheetWebSource } from "./webPage";

/** Un champ d'en-tête de la feuille : « À », « Objet ». */
export interface PreviewOverlayField {
  label: string;
  value: ReactNode;
}

export interface PreviewOverlayProps {
  /** Nom du contenu montré : nom accessible de la feuille (« Réponse à Paul »). */
  label: string;
  /** Champs d'en-tête, une ligne chacun, séparés par un trait. */
  fields?: readonly PreviewOverlayField[];
  /** Image à juger (une maquette, une capture) : la feuille s'élargit, l'image s'y lit en entier, avant le corps. */
  image?: PreviewOverlayImage;
  /** Corps de la feuille : texte, `Mark`, `Markdown`. Il défile si la feuille dépasse l'écran. Facultatif avec `image`. */
  children?: ReactNode;
  /** Sources du contenu, en pied de feuille : « Repris de la mémoire : compte rendu du 17 déc. · ticket PRJ-412 ». */
  sources?: { label?: string; items: readonly string[] };
  /** La pastille d'action, posée en bas au centre : `FloatingPill` (état `ask`). */
  pill?: ReactNode;
  /** Échap, quand le focus est dans le calque. */
  onDismiss?: () => void;
}

function PreviewOverlayView({ label, fields, image, children, sources, pill, onDismiss }: PreviewOverlayProps) {
  const m = useMessages();
  const sourcesId = useId();
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Escape" || !onDismiss || e.defaultPrevented) return;
    e.preventDefault();
    onDismiss();
  };
  const hasSources = Boolean(sources && sources.items.length > 0);
  return (
    <div onKeyDown={onKeyDown} className="socle-box fixed inset-0 flex flex-col items-center gap-4 bg-transparent px-4 pt-8 pb-4 font-sans text-fg">
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <article
          aria-label={label}
          aria-describedby={hasSources ? sourcesId : undefined}
          className={cx(
            "socle-box socle-toast-in flex max-h-full max-w-full min-w-0 flex-col overflow-hidden rounded-lg border border-solid border-line bg-surface-raised text-md text-fg shadow-lg forced-colors:border-[CanvasText]",
            image ? "w-[var(--overlay-sheet-wide-w)]" : "w-[var(--overlay-sheet-w)]",
          )}
        >
          {fields && fields.length > 0 && (
            <dl className="m-0 shrink-0">
              {fields.map((f) => (
                <div key={f.label} className="flex gap-3 border-0 border-b border-solid border-line px-4 py-2">
                  <dt className="w-16 shrink-0 text-fg-2">{f.label}</dt>
                  <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {image ? (
            <div className="min-h-0 flex-1 overflow-auto leading-[1.5] [overflow-wrap:anywhere]">
              <SheetImage {...image} />
              {children && <div className="border-0 border-t border-solid border-line px-4 py-3">{children}</div>}
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-auto px-4 py-3 leading-[1.5] [overflow-wrap:anywhere]">{children}</div>
          )}
          {hasSources && sources && (
            <p id={sourcesId} className="m-0 shrink-0 bg-surface-side px-4 py-2 text-sm text-fg-2">
              {m.overlaySourcesLine(sources.label ?? m.overlaySources, sources.items.join(" · "))}
            </p>
          )}
        </article>
      </div>
      {pill && <div className="socle-overlay-pill flex max-w-full shrink-0 justify-center">{pill}</div>}
    </div>
  );
}

function PreviewOverlayRoot(props: PreviewOverlayProps | PreviewSheetsProps) {
  return "sheets" in props ? <PreviewSheets {...props} /> : <PreviewOverlayView {...props} />;
}

/** Calque d'aperçu plein écran pour fenêtre transparente : une feuille et sa pastille d'action (D-687), ou des feuilles à lire, sans bouton (D-718). */
export const PreviewOverlay: MemoExoticComponent<(props: PreviewOverlayProps | PreviewSheetsProps) => ReactNode> = memo(PreviewOverlayRoot);
PreviewOverlay.displayName = "PreviewOverlay";
