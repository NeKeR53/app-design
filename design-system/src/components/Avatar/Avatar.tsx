/*
 * Avatar : image ou initiales, sur fond neutre, ou teinté (`color="tinted"`). Spec : Avatar.spec.md. Décisions : D-163, D-468, D-552.
 */
import { useState } from "react";
import { Button } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { Tooltip } from "../Tooltip/Tooltip";
import { hueOf, hueStyle } from "../../lib/hue";

export interface AvatarProps {
  /** Nom de la personne ou de l'élément : nom accessible et source des initiales. */
  name: string;
  /** Adresse de l'image. Si elle ne charge pas, les initiales s'affichent. */
  src?: string;
  /** 24, 32 ou 40 px. */
  size?: "sm" | "md" | "lg";
  /**
   * Action au clic (D-552) : l'avatar devient un bouton rond, sans fond au survol ni à la pression,
   * avec un focus clavier rond. À donner avec `label`.
   */
  onPress?: () => void;
  /** Nom de l'action, avec `onPress` : nom accessible du bouton et info-bulle (« Responsable : Camille Martin, changer »). */
  label?: string;
}

const SIZE = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
} as const;

/** Initiales : première lettre du premier et du dernier mot qui commencent par une lettre ; « ? » sinon. */
export function initials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w));
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((w) => [...(w ?? "")][0]?.toLocaleUpperCase() ?? "").join("") || "?";
}

/** Cercle de 24, 32 ou 40 px : l'image, ou les initiales sur fond neutre (D-163). */
export function Avatar({ name, src, size = "md", onPress, label }: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const showImage = src && failed !== src;
  const avatar = (
    <span
      role="img"
      aria-label={name}
      {...hueStyle(hueOf(name))}
      className={cx(
        "socle-avatar inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-(--avatar-bg,var(--field)) font-sans leading-none font-semibold text-fg select-none",
        SIZE[size],
      )}
    >
      {showImage ? <img src={src} alt="" className="block size-full object-cover" onError={() => setFailed(src)} /> : <span aria-hidden>{initials(name)}</span>}
    </span>
  );
  if (!onPress) return avatar;
  // Bouton rond, sans fond au survol ni à la pression : le cercle reste seul (D-552).
  return (
    <Tooltip content={label ?? name} placement="bottom">
      <Button aria-label={label ?? name} aria-describedby="" onPress={onPress} className={cx(buttonReset, "socle-avatar-button inline-grid shrink-0 cursor-default place-items-center rounded-full", focusRing)}>
        {avatar}
      </Button>
    </Tooltip>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
Avatar.displayName = "Avatar";
