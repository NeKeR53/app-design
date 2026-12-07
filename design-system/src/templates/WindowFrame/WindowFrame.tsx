/*
 * WindowFrame : cadre d'une fenêtre secondaire sans barre de titre native (log, console, document détaché).
 * Spec : WindowFrame.spec.md. Décisions : D-583 (après D-020, D-370, D-422, D-458, D-459).
 * La barre est celle d'AppShell réduite au titre : même hauteur, mêmes places réservées, mêmes boutons Windows,
 * même zone de déplacement. Socle n'appelle aucune API de fenêtre : l'app passe ses actions au provider.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { cx } from "../../lib/cx";
import { useSocle } from "../../provider/SocleProvider";
import { WindowButtons } from "../../patterns/AppShell/WindowButtons";

export interface WindowFrameProps {
  /** Titre de la fenêtre, centré dans la barre. Le même que le titre natif de la fenêtre. */
  title: string;
  /** Contenu de la fenêtre : il remplit la place sous la barre et gère son propre défilement. */
  children: ReactNode;
}

function WindowFrameView({ title, children }: WindowFrameProps) {
  const { platform, isFullscreen, windowControls } = useSocle();
  // Web : le navigateur dessine sa propre barre, la fenêtre n'en ajoute pas.
  if (platform === "web") return <div className="flex h-dvh max-h-full min-h-0 flex-col overflow-hidden bg-surface font-sans text-md text-fg">{children}</div>;
  const macFullscreen = platform === "macos" && isFullscreen;
  return (
    <div className="grid h-dvh max-h-full grid-rows-[var(--bar-h)_minmax(0,1fr)] overflow-hidden bg-surface font-sans text-md text-fg">
      {/* Tout clic dans la barre déplace la fenêtre et le double-clic l'agrandit ou la restaure, sauf sur un bouton (D-458).
          Plein écran macOS : la fenêtre ne bouge pas, la barre n'est plus une zone de déplacement (D-370). */}
      <div
        data-socle-zone="bar"
        {...(macFullscreen ? {} : { "data-tauri-drag-region": "deep" })}
        className={cx(
          "relative flex min-w-0 items-center justify-center border-b border-line",
          // Places réservées des deux côtés, pour que le titre reste au centre de la fenêtre :
          // 146 px pour les boutons Windows (138 px et l'écart de 8 px, D-459), 78 px pour ceux de macOS (D-020).
          platform === "windows" ? "px-[146px]" : macFullscreen ? "px-2" : "px-[78px]",
        )}
      >
        <span className="truncate text-md font-heading">{title}</span>
        {platform === "windows" && windowControls && <WindowButtons controls={windowControls} />}
      </div>
      <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">{children}</div>
    </div>
  );
}

/** Fenêtre secondaire avec la barre de titre dessinée par socle (D-583). */
export const WindowFrame: MemoExoticComponent<(props: WindowFrameProps) => ReactNode> = memo(WindowFrameView);
WindowFrame.displayName = "WindowFrame";
