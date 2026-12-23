/*
 * Miniature d'une fenêtre dans un thème. Spec : ThemePreview.spec.md. Décision : D-830.
 * Dessin fixe : un menu, un titre, un bloc, deux lignes, un bouton. Les couleurs viennent du thème montré, pas de la page.
 */
import { memo, type CSSProperties, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { accentVariables, useSocle } from "../../provider/SocleProvider";
import type { SocleTheme, ThemeMode } from "../../provider/theme";
import { miniatureVariables } from "../../provider/themePreview";

export interface ThemePreviewProps {
  /** Thème montré. Défaut : le rendu de l'app sans thème. */
  theme?: SocleTheme;
  /** Clair, sombre, ou les deux coupés en biais (`auto` : comme l'ordinateur). */
  scheme: ThemeMode | "auto";
  /** Accent choisi, en hexadécimal ; il passe avant celui du thème, comme dans l'app. */
  accent?: string;
  /** `sm` : moins de traits, pour une vignette de moins de 120 px. */
  size?: "sm" | "md";
  /** Nom de l'image, si elle est seule. Dans une tuile, rien : la tuile a son nom. */
  label?: string;
}

const bar = "block h-[4.5%] min-h-[4px] rounded-[2px]";
const line = "absolute h-1 rounded-[2px] bg-(--line-strong)";

function Miniature({ vars, isSmall, isCut }: { vars: Record<string, string>; isSmall: boolean; isCut?: boolean }) {
  return (
    <span style={vars as CSSProperties} className={cx("absolute inset-0 flex bg-(--surface)", isCut && "[clip-path:polygon(58%_0,100%_0,100%_100%,42%_100%)]")}>
      <span className="flex w-[32%] flex-col gap-[7%] border-r border-(--line) bg-(--surface-side) px-[6%] pt-[9%]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cx(bar, i === 1 ? "bg-(--accent)" : "bg-(--line-strong)")} />
        ))}
      </span>
      <span className="relative flex-1">
        <span className="absolute top-[14%] left-[8%] h-1 w-[34%] rounded-[2px] bg-(--fg) opacity-75" />
        {!isSmall && <span className="absolute top-[30%] right-[8%] h-[20%] w-[42%] rounded-[4px] border border-(--line) bg-(--field)" />}
        <span className={cx(line, "left-[8%] w-[62%]", isSmall ? "top-[38%]" : "top-[60%]")} />
        {!isSmall && <span className={cx(line, "top-[70%] left-[8%] w-[46%]")} />}
        <span className="absolute right-[8%] bottom-[9%] h-[12%] w-[26%] rounded-[3px] bg-(--accent)" />
      </span>
    </span>
  );
}

function ThemePreviewView({ theme, scheme, accent, size = "md", label }: ThemePreviewProps) {
  const { color } = useSocle();
  const accents = accent ? accentVariables(accent) : null;
  const vars = (mode: ThemeMode) => miniatureVariables(theme, mode, color === "tinted", accents?.[mode]["--accent"]);
  const isSmall = size === "sm";
  return (
    <span {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} data-theme-preview={scheme} className="relative block aspect-[1.62] w-full overflow-hidden rounded-md">
      <Miniature vars={vars(scheme === "dark" ? "dark" : "light")} isSmall={isSmall} />
      {scheme === "auto" && <Miniature vars={vars("dark")} isSmall={isSmall} isCut />}
    </span>
  );
}

export const ThemePreview: MemoExoticComponent<(props: ThemePreviewProps) => ReactNode> = memo(ThemePreviewView);
ThemePreview.displayName = "ThemePreview";
