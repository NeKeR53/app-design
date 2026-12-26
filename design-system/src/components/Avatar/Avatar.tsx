/*
 * Avatar : image, initiales ou icône, sur fond neutre, ou teinté (`color="tinted"`). Spec : Avatar.spec.md. Décisions : D-163,
 * D-468, D-552, D-692, D-722.
 */
import { useState, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { agentFace } from "../../lib/agentFace";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { Tooltip } from "../Tooltip/Tooltip";
import { hueOf, hueStyle, type Hue } from "../../lib/hue";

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
  /**
   * Teinte d'identité, visible en `color="tinted"` (D-692). Défaut : tirée du nom (D-468). Pour qu'une identité garde
   * sa couleur quand son nom change, l'app la tire de son identifiant (`hueOf(id)`).
   */
  hue?: Hue;
  /**
   * Icône à la place des initiales, sans image (D-692) : une identité qui n'est pas une personne nommée, comme un
   * assistant fourni par l'app. 14, 16 ou 20 px selon la taille.
   */
  icon?: ReactNode;
  /**
   * Logo de marque (D-722) : adresse d'une image, montrée dans ses couleurs, entière, à la taille d'une icône (14, 16 ou
   * 20 px), centrée sur un disque clair cerné d'un trait. Pour un compte ou un agent lié à un service (Telegram,
   * Gmail…). `src` passe devant ; un logo qui ne charge pas laisse la place à l'icône, sinon aux initiales.
   */
  logo?: string;
  /**
   * L'identité est un agent (D-880) : aucun disque ni fond. Le trait de `icon` prend la teinte `hue` si elle est donnée,
   * le logo ou l'image prend la même part de la boîte qu'un trait.
   */
  isAgent?: boolean;
}

const ICON = {
  sm: "[&>svg]:size-3.5",
  md: "[&>svg]:size-4",
  lg: "[&>svg]:size-5",
} as const;

const LOGO = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
} as const;

const SIDE = { sm: 24, md: 32, lg: 40 } as const;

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
export function Avatar({ name, src, size = "md", onPress, label, hue, icon, logo, isAgent }: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const showImage = src && failed !== src;
  const showLogo = !showImage && logo && failed !== logo;
  const avatar = isAgent ? (
    <span role="img" aria-label={name} className="inline-grid shrink-0 place-items-center">
      {agentFace({ hue, size: SIDE[size], icon: showImage ? (
            <img src={src} alt="" onError={() => setFailed(src)} />
          ) : showLogo ? (
            <img src={logo} alt="" draggable={false} onError={() => setFailed(logo)} />
          ) : (
            (icon ?? <span className="text-sm font-semibold">{initials(name)}</span>)
          ) })}
    </span>
  ) : (
    <span
      role="img"
      aria-label={name}
      data-logo={showLogo || undefined}
      {...hueStyle(hue ?? hueOf(name))}
      className={cx(
        "socle-avatar inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-(--avatar-bg,var(--field)) font-sans leading-none font-semibold text-fg select-none",
        SIZE[size],
      )}
    >
      {showImage ? (
        <img src={src} alt="" className="block size-full object-cover" onError={() => setFailed(src)} />
      ) : showLogo ? (
        <img src={logo} alt="" draggable={false} className={cx("block object-contain", LOGO[size])} onError={() => setFailed(logo)} />
      ) : icon ? (
        <span aria-hidden className={cx("inline-grid place-items-center", ICON[size])}>
          {icon}
        </span>
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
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
