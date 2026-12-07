/*
 * Page servie dans une iframe. Spec : FrameView.spec.md. Décision : D-580.
 * FrameView : l'hôte (l'iframe qui remplit sa zone, et des calques posés sur elle).
 * FrameView.Layer : un calque de l'hôte, placé sur une zone de la page servie.
 * FrameDocument : le document servi, qui occupe toute la hauteur de l'iframe.
 */
import { type MouseEvent, type PointerEvent, type ReactNode, type Ref, useLayoutEffect, memo, type MemoExoticComponent } from "react";

export interface FrameViewProps {
  /** Adresse de la page servie. */
  src: string;
  /** Titre de l'iframe (nom accessible). */
  title: string;
  /** Permissions de l'iframe. */
  sandbox?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  /** L'iframe, pour l'app : messages, focus. Jamais pour changer son rendu. */
  frameRef?: Ref<HTMLIFrameElement>;
  /** La zone de l'hôte, repère des calques. */
  rootRef?: Ref<HTMLDivElement>;
  /** Calques posés sur la page (`FrameView.Layer`). */
  children?: ReactNode;
}

/** Remplit sa zone (flex 1, toute la hauteur), sans bord, sur `--surface`. */
function FrameViewRoot({ src, title, sandbox, referrerPolicy, frameRef, rootRef, children }: FrameViewProps) {
  return (
    <div ref={rootRef} className="relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
      <iframe
        ref={frameRef}
        className="block h-full min-h-0 w-full flex-1 border-0 bg-surface"
        title={title}
        src={src}
        sandbox={sandbox}
        referrerPolicy={referrerPolicy}
      />
      {children}
    </div>
  );
}
FrameViewRoot.displayName = "FrameView";

export interface FrameLayerProps {
  /** Zone couverte, en pixels de l'hôte. */
  rect: { x: number; y: number; width: number; height: number };
  /** Calque caché (gardé monté). */
  isHidden?: boolean;
  /** Découpe (`clip-path`) calculée par l'app : seule la partie visible de la zone reçoit le calque. */
  clip?: string;
  /** Inactif : ni focus ni saisie (`inert`). */
  isInert?: boolean;
  /** Nom du calque, pour l'app et les tests (`data-layer`). */
  name?: string;
  layerRef?: Ref<HTMLDivElement>;
  /** Gardes posées par l'app avant que l'événement n'atteigne le contenu. */
  onPointerDownCapture?: (event: PointerEvent<HTMLDivElement>) => void;
  onMouseDownCapture?: (event: MouseEvent<HTMLDivElement>) => void;
  onClickCapture?: (event: MouseEvent<HTMLDivElement>) => void;
  children?: ReactNode;
}

/** Calque sur `--surface`, rogné à sa zone. */
function FrameLayer({ rect, isHidden = false, clip, isInert = false, name, layerRef, children, ...guards }: FrameLayerProps) {
  return (
    <div
      ref={layerRef}
      data-layer={name}
      inert={isInert}
      className="absolute overflow-hidden bg-surface"
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        visibility: isHidden ? "hidden" : "visible",
        clipPath: clip,
      }}
      {...guards}
    >
      {children}
    </div>
  );
}
FrameLayer.displayName = "FrameView.Layer";

export const FrameView = Object.assign(FrameViewRoot, { Layer: FrameLayer });

export interface FrameDocumentProps {
  children?: ReactNode;
}

/**
 * Racine du document servi dans l'iframe : marque `<html data-socle-frame>`, ce qui donne au document toute la
 * hauteur de l'iframe, le fond `--surface`, et à `#root` le défilement (styles.css, D-580).
 */
function FrameDocumentView({ children }: FrameDocumentProps) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-socle-frame", "");
    return () => root.removeAttribute("data-socle-frame");
  }, []);
  return <>{children}</>;
}
/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const FrameDocument: MemoExoticComponent<(props: FrameDocumentProps) => ReactNode> = memo(FrameDocumentView);
FrameDocument.displayName = "FrameDocument";
