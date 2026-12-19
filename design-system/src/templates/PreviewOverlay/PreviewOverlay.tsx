/*
 * Calque d'aperçu plein écran, pour une fenêtre transparente sans bordure (D-687). Spec : PreviewOverlay.spec.md.
 * Le fond reste transparent : le flou de ce qui est derrière vient de l'effet natif de la fenêtre (vibrancy sous
 * macOS, Acrylic sous Windows), jamais d'un filtre CSS. Une feuille centrée montre le contenu ; la pastille d'action
 * (FloatingPill) se pose en bas.
 */
import { type KeyboardEvent, type MemoExoticComponent, type ReactNode, memo, useId } from "react";
import { useMessages } from "../../provider/SocleProvider";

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
  /** Corps de la feuille : texte, `Mark`, `Markdown`. Il défile si la feuille dépasse l'écran. */
  children: ReactNode;
  /** Sources du contenu, en pied de feuille : « Repris de la mémoire : compte rendu du 17 déc. · ticket PRJ-412 ». */
  sources?: { label?: string; items: readonly string[] };
  /** La pastille d'action, posée en bas au centre : `FloatingPill` (état `ask`). */
  pill?: ReactNode;
  /** Échap, quand le focus est dans le calque. */
  onDismiss?: () => void;
}

function PreviewOverlayView({ label, fields, children, sources, pill, onDismiss }: PreviewOverlayProps) {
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
          className="socle-box socle-toast-in flex max-h-full w-[var(--overlay-sheet-w)] max-w-full min-w-0 flex-col overflow-hidden rounded-lg border border-solid border-line bg-surface-raised text-md text-fg shadow-lg forced-colors:border-[CanvasText]"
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
          <div className="min-h-0 flex-1 overflow-auto px-4 py-3 leading-[1.5] [overflow-wrap:anywhere]">{children}</div>
          {hasSources && sources && (
            <p id={sourcesId} className="m-0 shrink-0 bg-surface-side px-4 py-2 text-sm text-fg-2">
              {m.overlaySourcesLine(sources.label ?? m.overlaySources, sources.items.join(" · "))}
            </p>
          )}
        </article>
      </div>
      {pill && <div className="flex max-w-full shrink-0 justify-center">{pill}</div>}
    </div>
  );
}

/** Calque d'aperçu plein écran pour fenêtre transparente : feuille centrée, pastille d'action en bas (D-687). */
export const PreviewOverlay: MemoExoticComponent<(props: PreviewOverlayProps) => ReactNode> = memo(PreviewOverlayView);
PreviewOverlay.displayName = "PreviewOverlay";
