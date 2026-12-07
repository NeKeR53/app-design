/*
 * Boutons de fenêtre Windows dessinés par socle (D-020, D-422) : barre du haut d'AppShell et barre de WindowFrame (D-583).
 * Module interne, non exporté par index.ts.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { Button } from "react-aria-components/Button";
import { useMessages, type WindowControls as WindowControlsActions } from "../../provider/SocleProvider";
import { buttonReset, cx } from "../../lib/cx";

/** Tracés des boutons de fenêtre, à la manière de Windows 11 : 10 × 10 px, trait de 1 px (D-422). */
const winGlyph = { width: 10, height: 10, viewBox: "0 0 10 10", fill: "none", stroke: "currentColor", strokeWidth: 1, "aria-hidden": true } as const;
const MinimizeGlyph = () => (
  <svg {...winGlyph}>
    <path d="M0 5.5h10" />
  </svg>
);
const MaximizeGlyph = () => (
  <svg {...winGlyph}>
    <rect x="0.5" y="0.5" width="9" height="9" rx="1" />
  </svg>
);
const RestoreGlyph = () => (
  <svg {...winGlyph}>
    <rect x="0.5" y="2.5" width="7" height="7" rx="1" />
    <path d="M2.5 2.5V1.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1" />
  </svg>
);
const CloseGlyph = () => (
  <svg {...winGlyph}>
    <path d="M0.5 0.5l9 9M9.5 0.5l-9 9" />
  </svg>
);

/**
 * Boutons de fenêtre Windows (D-020, D-422) : réduire, agrandir ou restaurer, fermer, 46 px de large chacun, toute la
 * hauteur de la barre, collés au bord droit, dans les 138 px réservés. Le survol de « Fermer » passe au rouge de Windows.
 * Ce ne sont pas des zones de déplacement. Hors de la tabulation, comme ceux du système (Alt+F4, Win+flèches au clavier).
 */
function WindowButtonsView({ controls }: { controls: WindowControlsActions }) {
  const m = useMessages();
  const maximized = controls.isMaximized ?? false;
  const base = cx(buttonReset, "grid h-full w-[46px] place-items-center text-fg outline-none");
  return (
    // `false` : les boutons de fenêtre ne sont jamais une zone de déplacement, même entre deux boutons (D-422, D-458).
    <div data-socle-window-controls="" data-tauri-drag-region="false" className="absolute top-0 right-0 bottom-0 flex">
      <Button excludeFromTabOrder aria-label={m.minimizeWindow} onPress={controls.onMinimize} className={cx(base, "data-hovered:bg-hover data-pressed:bg-selected")}>
        <MinimizeGlyph />
      </Button>
      <Button excludeFromTabOrder aria-label={maximized ? m.restoreWindow : m.maximizeWindow} onPress={controls.onToggleMaximize} className={cx(base, "data-hovered:bg-hover data-pressed:bg-selected")}>
        {maximized ? <RestoreGlyph /> : <MaximizeGlyph />}
      </Button>
      <Button excludeFromTabOrder aria-label={m.closeWindow} onPress={controls.onClose} className={cx(base, "data-hovered:bg-win-close data-hovered:text-win-close-fg data-pressed:bg-win-close/90 data-pressed:text-win-close-fg")}>
        <CloseGlyph />
      </Button>
    </div>
  );
}

export const WindowButtons: MemoExoticComponent<(props: { controls: WindowControlsActions }) => ReactNode> = memo(WindowButtonsView);
WindowButtons.displayName = "WindowButtons";
