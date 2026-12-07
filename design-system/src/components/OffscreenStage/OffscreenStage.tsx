/*
 * Rendu hors de la vue. Spec : OffscreenStage.spec.md. Décision : D-580.
 * Des vues rendues à une taille fixe pour être capturées ou mesurées, jamais vues ni atteintes au clavier.
 */
import type { ReactNode } from "react";

export interface OffscreenStageProps {
  children?: ReactNode;
}

/** Hors de l'écran, transparent, sans pointeur ni focus (`inert`), ignoré des lecteurs d'écran. */
function OffscreenStageRoot({ children }: OffscreenStageProps) {
  return (
    <div className="pointer-events-none fixed top-0 left-[-20000px] opacity-0" aria-hidden="true" inert>
      {children}
    </div>
  );
}
OffscreenStageRoot.displayName = "OffscreenStage";

export interface OffscreenViewportProps {
  /** Taille de la vue, en pixels. */
  width: number;
  height: number;
  children?: ReactNode;
}

/** Une vue à taille fixe ; son contenu la remplit. */
function OffscreenViewport({ width, height, children }: OffscreenViewportProps) {
  return (
    <div className="flex" style={{ width, height }}>
      {children}
    </div>
  );
}
OffscreenViewport.displayName = "OffscreenStage.Viewport";

export const OffscreenStage = Object.assign(OffscreenStageRoot, { Viewport: OffscreenViewport });
