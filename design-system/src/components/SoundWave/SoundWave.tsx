/*
 * Onde d'un son, en barres. Spec : SoundWave.spec.md. Décision : D-836.
 * Un seul tracé : les barres s'étirent avec la largeur, sans un élément par barre.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";

export interface SoundWaveProps {
  /**
   * Niveaux de 0 à 1, du plus ancien au plus récent : les derniers à droite. Sans eux, une forme dessinée,
   * toujours la même pour un même `seed`.
   */
  levels?: readonly number[];
  /** Ce qui choisit la forme dessinée : le nom de la voix. */
  seed?: string;
  /** Nombre de barres. Défaut : 64. */
  bars?: number;
  /** `accent` : le son est là, ou il passe. `muted` : au repos. */
  tone?: "accent" | "muted";
  /** 28 ou 44 px de haut. */
  size?: "sm" | "md";
  /** Nom, si l'onde est seule à dire quelque chose. Sinon elle est décorative. */
  label?: string;
}

/** Hauteur au repos : un silence se voit encore. */
const REST = 0.06;

/** Une forme de parole : lente, avec des creux. Entre 0,12 et 0,9, sans hasard. */
function drawn(seed: string, bars: number): number[] {
  let g = 1;
  for (const c of seed) g = (g * 31 + c.charCodeAt(0)) % 997;
  return Array.from({ length: bars }, (_, i) => {
    const phrase = Math.abs(Math.sin(i * 0.37 + g)) * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.09 + g)));
    return 0.12 + 0.44 * phrase + 0.34 * Math.abs(Math.sin(i * 1.7 + g * 2));
  });
}

function SoundWaveView({ levels, seed = "", bars = 64, tone = "accent", size = "md", label }: SoundWaveProps) {
  const recent = levels?.slice(-bars);
  const heights = recent ? [...Array.from({ length: bars - recent.length }, () => 0), ...recent] : drawn(seed, bars);
  const path = heights
    .map((level, i) => {
      const h = Math.max(REST, Math.min(1, level)) * 50;
      return `M${i + 0.5} ${(50 - h).toFixed(1)}V${(50 + h).toFixed(1)}`;
    })
    .join("");
  return (
    <svg
      data-sound-wave={tone}
      viewBox={`0 0 ${bars} 100`}
      preserveAspectRatio="none"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cx("block w-full min-w-0", size === "sm" ? "h-7" : "h-11", tone === "accent" ? "text-accent" : "text-line-strong")}
    >
      <path d={path} stroke="currentColor" strokeWidth={0.68} fill="none" />
    </svg>
  );
}

export const SoundWave: MemoExoticComponent<(props: SoundWaveProps) => ReactNode> = memo(SoundWaveView);
SoundWave.displayName = "SoundWave";
