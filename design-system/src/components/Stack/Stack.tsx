/*
 * Pile de mise en page. Spec : Stack.spec.md. Décisions : D-576, D-855.
 * Une app pose ses blocs avec Stack, jamais avec ses propres classes ni son propre CSS.
 */
import { createElement, type CSSProperties, type ReactNode, type Ref, memo, type MemoExoticComponent } from "react";
import { cx } from "../../lib/cx";

/** Écarts de l'échelle Socle, en pixels. */
export type StackSpace = 0 | 4 | 8 | 12 | 16 | 24;

export interface StackProps {
  children?: ReactNode;
  /** `column` (défaut) : les blocs s'empilent ; `row` : ils s'alignent sur une ligne. */
  direction?: "column" | "row";
  /** Écart entre les enfants. Défaut : 0. */
  gap?: StackSpace;
  /** Alignement sur l'axe secondaire. Défaut : `stretch` en colonne, `center` en ligne. */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /** Répartition sur l'axe principal. */
  justify?: "start" | "center" | "end" | "between";
  /** En ligne : passe à la ligne quand la place manque. */
  wrap?: boolean;
  /** Prend toute la place restante de son parent (flex 1, sans débordement) et toute sa hauteur. Son contenu part du haut ; `justify="center"` le centre. */
  fill?: boolean;
  /** Défile verticalement quand le contenu dépasse. */
  scroll?: boolean;
  /** Marge intérieure : un écart pour tous les côtés, ou par axe et par côté. */
  padding?: StackSpace | { x?: StackSpace; y?: StackSpace; top?: StackSpace; bottom?: StackSpace };
  /** Largeur de lecture (760 px au plus, centrée), celle de `ChatTranscript`. */
  width?: "full" | "reading";
  /** Trait `--line` entre deux enfants, avec 8 px de part et d'autre (liste de lignes). */
  divided?: boolean;
  /** Disparaît quand il n'a aucun enfant rendu (`:empty`). */
  collapseEmpty?: boolean;
  /**
   * Hauteur mesurée par l'app (px), quand la place se calcule (modale qui défile).
   * `"window"` : toute la fenêtre, pour une page seule, sans `AppShell` autour (D-823).
   */
  height?: number | "window";
  /** Élément rendu. Défaut : `div`. `ul` et `ol` n'ont ni puce ni retrait. */
  as?: "div" | "section" | "main" | "aside" | "ul" | "ol" | "li" | "span" | "header" | "footer";
  /** Élément rendu, pour l'app : mesure, dépôt, focus. Jamais pour changer son rendu. */
  rootRef?: Ref<HTMLElement>;
  /** Nom accessible d'une région (`section`, `aside`, `ul`). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  role?: string;
  hidden?: boolean;
  /** Repère de test ou d'outil (`data-test`). */
  "data-test"?: string;
}

const gapClass: Record<StackSpace, string> = { 0: "gap-0", 4: "gap-1", 8: "gap-2", 12: "gap-3", 16: "gap-4", 24: "gap-6" };
const pClass: Record<StackSpace, string> = { 0: "p-0", 4: "p-1", 8: "p-2", 12: "p-3", 16: "p-4", 24: "p-6" };
const pxClass: Record<StackSpace, string> = { 0: "px-0", 4: "px-1", 8: "px-2", 12: "px-3", 16: "px-4", 24: "px-6" };
const pyClass: Record<StackSpace, string> = { 0: "py-0", 4: "py-1", 8: "py-2", 12: "py-3", 16: "py-4", 24: "py-6" };
const ptClass: Record<StackSpace, string> = { 0: "pt-0", 4: "pt-1", 8: "pt-2", 12: "pt-3", 16: "pt-4", 24: "pt-6" };
const pbClass: Record<StackSpace, string> = { 0: "pb-0", 4: "pb-1", 8: "pb-2", 12: "pb-3", 16: "pb-4", 24: "pb-6" };
const alignClass = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch", baseline: "items-baseline" } as const;
const justifyClass = { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between" } as const;

function paddingClasses(padding: StackProps["padding"]): string {
  if (padding === undefined) return "";
  if (typeof padding === "number") return pClass[padding];
  return cx(
    padding.x !== undefined && pxClass[padding.x],
    padding.y !== undefined && pyClass[padding.y],
    padding.top !== undefined && ptClass[padding.top],
    padding.bottom !== undefined && pbClass[padding.bottom],
  );
}

/** Pile flex sans largeur minimale (le texte long se coupe au lieu d'élargir la page). */
function StackView({
  children,
  direction = "column",
  gap = 0,
  align,
  justify,
  wrap = false,
  fill = false,
  scroll = false,
  padding,
  width = "full",
  divided = false,
  collapseEmpty = false,
  height,
  as: Element = "div",
  rootRef,
  hidden,
  ...rest
}: StackProps) {
  const row = direction === "row";
  const style: CSSProperties | undefined = typeof height === "number" ? { height } : undefined;
  return createElement(
    Element,
    {
      // La référence suit l'élément choisi par `as`.
      ref: rootRef,
      hidden,
      className: cx(
        "flex min-w-0",
        row ? "flex-row" : "flex-col",
        gapClass[gap],
        align ? alignClass[align] : row && "items-center",
        justify && justifyClass[justify],
        wrap && "flex-wrap",
        // h-full aussi en ligne : dans un parent qui n'est pas flex (zone qui défile), flex-1 ne donne aucune hauteur.
        fill && "socle-fill h-full min-h-0 flex-1 self-stretch",
        // Dans une rangée, l'étirement suffit ; une hauteur en % l'annule quand la rangée n'a pas de hauteur fixe (D-855).
        row && "[&>.socle-fill]:h-auto",
        scroll && "min-h-0 overflow-y-auto",
        height !== undefined && "min-h-0",
        height === "window" && "h-dvh",
        width === "reading" && "mx-auto box-border w-full max-w-[760px]",
        (Element === "ul" || Element === "ol") && "m-0 list-none p-0",
        divided && (row ? "divide-x divide-line [&>*]:px-2" : "divide-y divide-line [&>*]:py-2"),
        collapseEmpty && "empty:hidden",
        paddingClasses(padding),
      ),
      style,
      ...rest,
    },
    children,
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const Stack: MemoExoticComponent<(props: StackProps) => ReactNode> = memo(StackView);
Stack.displayName = "Stack";
