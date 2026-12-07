/*
 * Texte courant hors gabarit. Spec : Text.spec.md. Décision : D-576.
 */
import { type ReactNode, memo, type MemoExoticComponent } from "react";
import { cx } from "../../lib/cx";

export type TextTone = "default" | "muted" | "subtle" | "danger" | "warning" | "success";

export interface TextProps {
  children?: ReactNode;
  /** Élément rendu. Défaut : `p`. Un titre de page vient du gabarit : `h1` ne sert qu'aux écrans sans gabarit. */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "strong" | "label";
  /** Taille de l'échelle Socle. `meta` : 12 px ; `default` : 13 px ; `title` : 20 px. */
  size?: "meta" | "default" | "large" | "title";
  tone?: TextTone;
  weight?: "normal" | "medium" | "strong";
  /** Coupe les mots longs (chemins, adresses) au lieu de déborder. */
  breakAnywhere?: boolean;
  /** Une seule ligne, coupée par « … ». */
  truncate?: boolean;
  id?: string;
  /** Repère de test ou d'outil. */
  "data-test"?: string;
}

const sizeClass = { meta: "text-sm", default: "text-md", large: "text-lg", title: "text-2xl" } as const;
const toneClass: Record<TextTone, string> = {
  default: "text-fg",
  muted: "text-fg-2",
  subtle: "text-fg-3",
  danger: "text-danger",
  warning: "text-warning",
  success: "text-success",
};
const weightClass = { normal: "font-normal", medium: "font-medium", strong: "font-semibold" } as const;

function TextView({
  children,
  as: Element = "p",
  size = "default",
  tone = "default",
  weight,
  breakAnywhere = false,
  truncate = false,
  ...rest
}: TextProps) {
  const heading = Element === "h1" || Element === "h2" || Element === "h3";
  return (
    <Element
      className={cx(
        "m-0 min-w-0",
        sizeClass[size],
        toneClass[tone],
        weightClass[weight ?? (heading ? "strong" : "normal")],
        heading && "font-heading",
        breakAnywhere && "[overflow-wrap:anywhere]",
        truncate && "truncate",
      )}
      {...rest}
    >
      {children}
    </Element>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas ce composant (D-572). */
export const Text: MemoExoticComponent<(props: TextProps) => ReactNode> = memo(TextView);
Text.displayName = "Text";
