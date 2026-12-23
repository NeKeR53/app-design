/*
 * Onde d'un son, en barres. Spec : SoundWave.spec.md. Décisions : D-836, D-858.
 * Un seul tracé : les barres s'étirent avec la largeur, sans un élément par barre.
 */
import { memo, type MemoExoticComponent, type ReactNode, useLayoutEffect, useRef } from "react";
import { cx } from "../../lib/cx";
import type { SoundMeter } from "../../lib/soundMeter";

export interface SoundWaveProps {
  /**
   * Niveaux de 0 à 1, du plus ancien au plus récent : les derniers à droite. Sans eux, une forme dessinée,
   * toujours la même pour un même `seed`.
   */
  levels?: readonly number[];
  /** Un son en direct : l'onde se redessine seule, sans nouveau rendu (D-858). Remplace `levels`. */
  meter?: SoundMeter;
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

/** Le tracé : une barre par niveau, centrée. */
function pathOf(heights: readonly number[]): string {
  let path = "";
  for (let i = 0; i < heights.length; i++) {
    const h = Math.max(REST, Math.min(1, heights[i] ?? 0)) * 50;
    path += `M${i + 0.5} ${(50 - h).toFixed(1)}V${(50 + h).toFixed(1)}`;
  }
  return path;
}

/** Les derniers niveaux, à droite ; un silence à gauche. */
function recentOf(levels: readonly number[], bars: number): number[] {
  const recent = levels.slice(-bars);
  return [...Array.from({ length: bars - recent.length }, () => 0), ...recent];
}

const strokeOf = (tone: "accent" | "muted") => (tone === "accent" ? "text-accent" : "text-line-strong");

/** L'onde d'un son en direct : le tracé s'écrit dans le DOM, `every` ms au moins entre deux dessins. */
export const LiveWave = memo(function LiveWave({ meter, bars, tone = "accent", every = 90, height }: { meter: SoundMeter; bars: number; tone?: "accent" | "muted"; every?: number; height: "h-7" | "h-11" | "h-full" }) {
  const path = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    let last = Number.NEGATIVE_INFINITY;
    let drawn = "";
    const draw = () => {
      const now = performance.now();
      if (document.hidden || now - last < every) return;
      last = now;
      const { levels, isMuted } = meter.read();
      const next = pathOf(recentOf(isMuted ? [] : levels, bars));
      if (next === drawn) return;
      drawn = next;
      path.current?.setAttribute("d", next);
    };
    draw();
    return meter.subscribe(draw);
  }, [meter, bars, every]);
  return (
    <svg data-sound-wave={tone} data-live="" viewBox={`0 0 ${bars} 100`} preserveAspectRatio="none" aria-hidden="true" className={cx("block w-full min-w-0", height, strokeOf(tone))}>
      <path ref={path} stroke="currentColor" strokeWidth={0.68} fill="none" />
    </svg>
  );
});
LiveWave.displayName = "SoundWave.Live";

function SoundWaveView({ levels, meter, seed = "", bars = 64, tone = "accent", size = "md", label }: SoundWaveProps) {
  const height = size === "sm" ? "h-7" : "h-11";
  if (meter) {
    const wave = <LiveWave meter={meter} bars={bars} tone={tone} height={height} />;
    return label ? (
      <span role="img" aria-label={label} className="block w-full min-w-0">
        {wave}
      </span>
    ) : (
      wave
    );
  }
  const path = pathOf(levels ? recentOf(levels, bars) : drawn(seed, bars));
  return (
    <svg
      data-sound-wave={tone}
      viewBox={`0 0 ${bars} 100`}
      preserveAspectRatio="none"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cx("block w-full min-w-0", height, strokeOf(tone))}
    >
      <path d={path} stroke="currentColor" strokeWidth={0.68} fill="none" />
    </svg>
  );
}

export const SoundWave: MemoExoticComponent<(props: SoundWaveProps) => ReactNode> = memo(SoundWaveView);
SoundWave.displayName = "SoundWave";
