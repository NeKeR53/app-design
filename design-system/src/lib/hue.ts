/*
 * Teintes d'identité (D-466, D-468) : huit noms, tokens `--hue-*` clair et sombre.
 * Elles ne se voient qu'avec `SocleProvider color="tinted"` (classe `socle-hue`, styles.css).
 */
import type { CSSProperties } from "react";

export const HUES = ["steel", "blue", "violet", "pink", "red", "orange", "green", "teal"] as const;

/** Teinte d'identité d'une section ou d'un élément. Ni un état, ni une série de graphique. */
export type Hue = (typeof HUES)[number];

/** Pose la teinte sur un élément `socle-hue` (variable CSS, aucune couleur en dur). */
export function hueStyle(hue: Hue | undefined) {
  return hue ? { style: { "--hue": `var(--hue-${hue})` } as CSSProperties } : {};
}

/** Teinte stable tirée d'un nom : la même personne garde sa couleur partout (D-468). */
export function hueOf(name: string): Hue {
  let h = 0;
  for (const c of name.trim().toLocaleLowerCase()) h = (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  return HUES[h % HUES.length] as Hue;
}
