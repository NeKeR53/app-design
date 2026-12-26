/*
 * Une chose qu'on possède : un module, un compte, un agent. Sa tuile, et la rangée des petites tuiles de ce qui s'en sert.
 * Pièces internes de SettingsPage, TileGrid, FolderCards, AccessList et ProgramCards (D-846 à D-850).
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { useMessages } from "../provider/SocleProvider";
import { agentFace } from "./agentFace";
import { cx } from "./cx";
import { hueStyle, type Hue } from "./hue";

/** Ce qu'il faut pour montrer une chose par son icône. */
export interface Thing {
  id: string;
  label: string;
  icon: ReactNode;
  /** Teinte de la tuile, en couleur `tinted`. Sans elle, la tuile reste neutre. */
  hue?: Hue;
  /** La chose est un agent : son icône sans tuile, teintée sur le trait (D-880). */
  isAgent?: boolean;
}

const SIZE = {
  20: "size-5 rounded-sm [&_svg]:size-3",
  24: "size-6 rounded-md [&_svg]:size-3.5",
  32: "size-8 rounded-md [&_svg]:size-[18px]",
  36: "size-9 rounded-lg [&_svg]:size-5",
  44: "size-11 rounded-lg [&_svg]:size-6",
  52: "size-[52px] rounded-lg [&_svg]:size-7",
} as const;

export interface ThingTileProps {
  icon: ReactNode;
  hue?: Hue | undefined;
  size: keyof typeof SIZE;
  isAgent?: boolean | undefined;
}

function ThingTileView({ icon, hue, size, isAgent }: ThingTileProps) {
  if (isAgent) return agentFace({ icon, hue, size });
  return (
    <span aria-hidden data-hue={hue} {...hueStyle(hue)} className={cx("socle-tile inline-grid shrink-0 place-items-center", SIZE[size])}>
      {icon}
    </span>
  );
}

export const ThingTile: MemoExoticComponent<(props: ThingTileProps) => ReactNode> = memo(ThingTileView);
ThingTile.displayName = "ThingTile";

export interface ThingRowProps {
  things: readonly Thing[];
  size: 20 | 24;
  /** Nom de la rangée, à partir des noms des choses. */
  describe: (names: string) => string;
}

/** Une rangée de tuiles : une seule image nommée, et le nom de chacune au survol. */
function ThingRowView({ things, size, describe }: ThingRowProps) {
  const { locale } = useMessages();
  if (things.length === 0) return null;
  const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(things.map((t) => t.label));
  return (
    <span role="img" aria-label={describe(names)} className={cx("inline-flex min-w-0 flex-wrap", size === 20 ? "gap-1" : "gap-1.5")}>
      {things.map((t) => (
        <span key={t.id} title={t.label} className="inline-flex">
          <ThingTile icon={t.icon} hue={t.hue} isAgent={t.isAgent} size={size} />
        </span>
      ))}
    </span>
  );
}

export const ThingRow: MemoExoticComponent<(props: ThingRowProps) => ReactNode> = memo(ThingRowView);
ThingRow.displayName = "ThingRow";
