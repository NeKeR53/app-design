/*
 * Contenu lu par les lecteurs d'écran, invisible à l'écran. Spec : VisuallyHidden.spec.md. Décision : D-576.
 */
import { type ReactNode, memo, type MemoExoticComponent } from "react";

export interface VisuallyHiddenProps {
  children?: ReactNode;
  /** Élément rendu. Défaut : `span`. */
  as?: "span" | "div" | "legend" | "h2";
  /** Annonce polie des changements (`role="status"`, `aria-live="polite"`). */
  live?: boolean;
  id?: string;
}

function VisuallyHiddenView({ children, as: Element = "span", live = false, id }: VisuallyHiddenProps) {
  return (
    <Element className="sr-only" id={id} {...(live ? { role: "status", "aria-live": "polite" as const } : {})}>
      {children}
    </Element>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const VisuallyHidden: MemoExoticComponent<(props: VisuallyHiddenProps) => ReactNode> = memo(VisuallyHiddenView);
VisuallyHidden.displayName = "VisuallyHidden";
