/*
 * Zone de contenu accolée, commune à AppShell et WindowFrame (D-608, D-609, D-620) : le bandeau gris des actions de la
 * page, puis le contenu qui touche le bandeau et les bords. Usage interne.
 */
import { memo, type MemoExoticComponent, type ReactNode, type Ref } from "react";
import { cx } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { BandContext, ContentZoneContext, JoinedPadContext, ZONE_BAND } from "./contentZone";

/** Bandeau gris : contrôles à gauche, actions à droite, puis les boutons d'affichage des zones (fenêtre secondaire). */
interface ContentBandProps {
  bar?: ReactNode;
  actions?: ReactNode;
  zonesRef?: Ref<HTMLSpanElement>;
}

function ContentBandView({ bar, actions, zonesRef }: ContentBandProps) {
  const m = useMessages();
  return (
    <div data-socle-zone="content-bar" className="shrink-0">
      {/* Recherche, filtres et sélecteurs à gauche ; actions à droite (D-553). */}
      <div role="toolbar" aria-label={m.pageTools} data-zone-band="" className={cx(ZONE_BAND, "overflow-x-auto whitespace-nowrap [scrollbar-width:thin] [&>*]:shrink-0")}>
        <BandContext.Provider value={true}>
          {bar}
          {actions || zonesRef ? (
            <div data-socle-zone="content-bar-actions" className="ms-auto flex items-center gap-1 [&>*]:shrink-0">
              {actions}
              {zonesRef ? <span ref={zonesRef} className="contents" /> : null}
            </div>
          ) : null}
        </BandContext.Provider>
      </div>
    </div>
  );
}

/**
 * Contenu sous le bandeau, accolé (D-608) : il touche le bandeau et les bords, sans cadre ni vide. Même arbre avec ou
 * sans bandeau : le contenu n'est jamais remonté quand le bandeau apparaît. Une page sans cadre (`none`) garde sa
 * marge ; un `Workspace` la pose dans son centre. `column` : le contenu est une colonne flexible, un enfant `flex-1`
 * remplit la hauteur (fenêtre secondaire : un journal, une console). Un `Workspace` posé ici annule lui-même la marge
 * (`JoinedPadContext`), sans `:has()` (D-569).
 */
interface ContentBodyProps {
  banded: boolean;
  unframed: boolean;
  column?: boolean;
  children: ReactNode;
}

function ContentBodyView({ banded, unframed, column = false, children }: ContentBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div data-zone-content="" className={cx("socle-focus-scroll relative min-h-0 flex-1 overflow-auto", column && "flex flex-col", unframed && "p-(--pad)")}>
        <ContentZoneContext.Provider value={banded}>
          <JoinedPadContext.Provider value={unframed}>{children}</JoinedPadContext.Provider>
        </ContentZoneContext.Provider>
      </div>
    </div>
  );
}

export const ContentBand: MemoExoticComponent<(props: ContentBandProps) => ReactNode> = memo(ContentBandView);
ContentBand.displayName = "ContentBand";

export const ContentBody: MemoExoticComponent<(props: ContentBodyProps) => ReactNode> = memo(ContentBodyView);
ContentBody.displayName = "ContentBody";
