/*
 * Carré d'identité (D-764) : l'icône d'un agent, d'une personne ou d'un compte, sur un carré de 20 px à sa couleur.
 * Le même devant son entrée dans la bande (`Sidebar.Item tile`) et devant son nom dans la barre du haut (`pageIcon`).
 * Au repos, la couleur est pâle ; au travail, elle est pleine et un arc tourne autour ; en attente, l'anneau est plein.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { hueStyle, type Hue } from "../../lib/hue";
import { useMessages } from "../../provider/SocleProvider";

export interface SidebarMarkProps {
  /** Icône, ou image d'un logo avec `logo`. */
  icon: ReactNode;
  /** Couleur de l'identité, visible avec `SocleProvider color="tinted"`. Sans elle, le carré est à l'encre du texte. */
  hue?: Hue;
  /** `activity` : au travail, un arc tourne autour. `waiting` : quelque chose attend l'utilisateur, l'anneau est plein. */
  indicator?: "activity" | "waiting";
  /** L'icône est un logo de marque : fond clair, dans tous les modes (D-722). */
  logo?: boolean;
}

/** Anneau plein : une bordure, dont l'épaisseur reste égale sur les quatre côtés à toutes les densités d'écran. */
const RING = "pointer-events-none absolute -inset-[3px] rounded-[7px] border-[1.5px] border-accent";
/** Piste de l'arc, de 1,5 px : le milieu est découpé par un masque. L'arc tourne par `transform`, sans repeindre. */
const TRACK =
  "pointer-events-none absolute -inset-[3px] overflow-hidden rounded-[7px] p-[1.5px] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]";
const ARC =
  "absolute -inset-1/2 animate-spin bg-[conic-gradient(color-mix(in_oklab,var(--accent)_24%,var(--surface))_0_55%,var(--accent)_82%_100%)] [animation-duration:1.2s] motion-reduce:animate-none";

function MarkView({ icon, hue, indicator, logo = false }: SidebarMarkProps) {
  const m = useMessages();
  return (
    <span
      {...(indicator ? { role: "img", "aria-label": indicator === "activity" ? m.activity : m.toDo } : { "aria-hidden": true })}
      data-mark={indicator ?? "idle"}
      className="relative inline-grid size-5 shrink-0 place-items-center"
    >
      <span
        {...hueStyle(hue)}
        data-hue={hue}
        data-logo={logo || undefined}
        className={cx(
          "inline-grid size-5 place-items-center overflow-hidden rounded-sm [&>img]:size-3.5 [&>img]:object-contain [&>svg]:size-[13px]",
          logo ? "socle-avatar" : !hue ? "bg-fg text-surface" : indicator ? "socle-tile" : "socle-avatar bg-field text-fg-2",
        )}
      >
        {icon}
      </span>
      {indicator === "waiting" && <span className={RING} />}
      {indicator === "activity" && (
        <span className={TRACK}>
          <span data-activity="" className={ARC} />
        </span>
      )}
    </span>
  );
}

export const SidebarMark: MemoExoticComponent<(props: SidebarMarkProps) => ReactNode> = memo(MarkView);
SidebarMark.displayName = "Sidebar.Mark";
