/*
 * Tuxedo : le visage d'un assistant, un smoking en une couleur (D-729). Le même près de l'heure, dans la pastille et
 * dans l'app. `isBarred` : il se tait.
 */
import { type MemoExoticComponent, type ReactNode, memo, useId } from "react";

export interface TuxedoProps {
  /** Côté, en px. Défaut : 16. */
  size?: number;
  /** Barré : sa voix est coupée. */
  isBarred?: boolean;
  /** Nom accessible. Sans lui, le dessin est décoratif. */
  label?: string;
}

function TuxedoView({ size = 16, isBarred = false, label }: TuxedoProps) {
  const mask = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="3 8.6 58 58"
      fill="currentColor"
      data-full=""
      focusable="false"
      className="shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {isBarred && (
        <mask id={mask}>
          <rect width="70" height="70" fill="#fff" />
          <path d="M6 14 58 64" stroke="#000" strokeWidth="11" />
        </mask>
      )}
      <g {...(isBarred ? { mask: `url(#${mask})` } : {})}>
        <path d="M4 61C4 40 10 22 17.6 14L32 56 46.4 14C54 22 60 40 60 61Z" />
        <path d="M22.8 16.6 32 20.6 41.2 16.6V29L32 25 22.8 29Z" />
        <circle cx="32" cy="22.8" r="3.9" />
      </g>
      {isBarred && <path d="M6 14 58 64" stroke="currentColor" strokeWidth="4.6" fill="none" />}
    </svg>
  );
}

/** Smoking en une couleur : le visage d'un assistant (D-729). */
export const Tuxedo: MemoExoticComponent<(props: TuxedoProps) => ReactNode> = memo(TuxedoView);
Tuxedo.displayName = "Tuxedo";
