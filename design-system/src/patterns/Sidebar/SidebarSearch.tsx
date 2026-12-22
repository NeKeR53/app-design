/*
 * Bouton de recherche de la bande (D-760) : il ouvre la recherche de l'app (palette de commandes, D-006). Ouverte, il est
 * à côté du bouton de repli, avec son raccourci ; repliée, il est une icône. Usage interne : AppShell et Sidebar.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { Search } from "../../icons";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { ariaShortcut, formatShortcut } from "../../lib/shortcut";
import { useMessages, useSocle } from "../../provider/SocleProvider";

export interface SidebarSearch {
  /** Ouvre la recherche de l'app, en général une `CommandPalette`. L'app écoute elle-même le raccourci. */
  onPress: () => void;
  /** Texte du bouton. Défaut : « Rechercher ». */
  label?: string;
  /** Raccourci montré. Défaut : `Mod+K` ; `null` : aucun, quand l'utilisateur l'a retiré. */
  shortcut?: string | null;
}

interface SearchButtonProps extends SidebarSearch {
  /** Icône seule, pour la bande repliée. */
  iconOnly?: boolean;
}

function SearchButtonView({ onPress, label, shortcut = "Mod+K", iconOnly = false }: SearchButtonProps) {
  const m = useMessages();
  const { isMac } = useSocle();
  const text = label ?? m.search;
  if (iconOnly) {
    return (
      <Tooltip content={text} {...(shortcut ? { shortcut } : {})} placement="end">
        <Button
          aria-label={text}
          onPress={onPress}
          className={cx(buttonReset, "flex h-(--row-h) w-9 cursor-default items-center justify-center rounded-md text-fg-2 data-hovered:bg-hover data-hovered:text-fg", focusRing)}
        >
          <Search size={17} />
        </Button>
      </Tooltip>
    );
  }
  // Ouverte, le bouton dit déjà son nom et son raccourci : pas d'info-bulle.
  const keys = shortcut ? ariaShortcut(shortcut, isMac) : null;
  return (
    <Button
      // React Aria filtre aria-keyshortcuts : on le pose directement sur l'élément.
      ref={(el) => {
        if (keys) el?.setAttribute("aria-keyshortcuts", keys);
        else el?.removeAttribute("aria-keyshortcuts");
      }}
      aria-label={text}
      onPress={onPress}
      className={cx(
        buttonReset,
        // Conteneur mesuré par le CSS : le raccourci, puis le texte, s'effacent quand la place manque.
        "@container flex h-7 min-w-0 flex-1 cursor-default items-center gap-2 rounded-md bg-surface px-2 text-left text-md text-fg-2 shadow-[inset_0_0_0_1px_var(--line)] data-hovered:text-fg data-hovered:shadow-[inset_0_0_0_1px_var(--line-strong)]",
        focusRing,
      )}
    >
      <Search size={15} />
      <span className="hidden min-w-0 truncate @[64px]:block">{text}</span>
      {shortcut && <kbd className="ml-auto hidden shrink-0 font-sans text-sm text-fg-3 @[136px]:block">{formatShortcut(shortcut, isMac, m)}</kbd>}
    </Button>
  );
}

export const SearchButton: MemoExoticComponent<(props: SearchButtonProps) => ReactNode> = memo(SearchButtonView);
SearchButton.displayName = "SearchButton";
