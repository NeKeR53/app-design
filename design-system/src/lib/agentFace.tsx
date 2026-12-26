/*
 * L'icône d'un agent, sans fond (D-880). Pièce interne de Sidebar.Mark, ProfilePanel, JobList, ThingTile, CheckTiles,
 * Avatar et des lignes des Réglages : une seule règle de taille, de couleur et de logo (styles.css, `.socle-agent-face`).
 * La boîte garde la taille de l'ancien carré : le dessin d'un trait, d'un logo ou d'une image en prend la même part.
 */
import type { CSSProperties, ReactNode } from "react";
import type { Hue } from "./hue";
import { markTone } from "./logoTone";

export interface AgentFaceProps {
  icon: ReactNode;
  /** Côté de la boîte, en px ou en valeur CSS. */
  size: number | string;
  /** Teinte du trait, en couleur `tinted`. Sans elle, l'encre du texte. */
  hue?: Hue | undefined;
  /** Couleur libre du trait, à la place de `hue`. */
  color?: string | undefined;
  /** L'icône est un logo de marque dessiné en SVG : dans la bande, il a la taille des images (D-880). */
  logo?: boolean | undefined;
}

/* Une fonction de rendu, pas un composant : une marque d'agent n'en monte pas un de plus. */
export function agentFace({ icon, size, hue, color, logo }: AgentFaceProps): ReactNode {
  const side = typeof size === "number" ? `${size}px` : size;
  return (
    <span
      aria-hidden
      data-hue={hue}
      data-logo={logo || undefined}
      data-large={(typeof size === "number" && size >= 32) || undefined}
      className="socle-agent-face"
      style={{ "--face": side, ...(hue ? { "--hue": `var(--hue-${hue})` } : {}), ...(color ? { color } : {}) } as CSSProperties}
      onLoad={markTone}
    >
      {icon}
    </span>
  );
}
