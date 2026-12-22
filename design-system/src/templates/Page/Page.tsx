/*
 * Page composée, bloc titré et grille de blocs. Spec : Page.spec.md. Décisions : D-213 à D-218, D-403, D-418, D-426,
 * D-595 (colonne principale et colonne latérale).
 */
import { Children, createContext, useContext, useId, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components/Button";
import { buttonReset, cx, focusRing } from "../../lib/cx";
import { CircleHelp } from "../../icons";
import { Tooltip } from "../../components/Tooltip/Tooltip";
import { useMessages } from "../../provider/SocleProvider";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { useTopBarActions } from "../../patterns/AppShell/TopBarActions";
import { BandContext, ContentZoneContext, useInContentZone, ZONE_BAND, ZONE_GAP } from "../../patterns/AppShell/contentZone";
import { Button } from "../../components/Button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { Skeleton, SkeletonGroup } from "../../components/Skeleton/Skeleton";
import { DropOverlay, useFileDrop } from "../../lib/fileDrop";
import { ReloadBar } from "../../lib/results";
import { offscreenSection } from "../../lib/offscreen";

/**
 * Vrai directement dans la colonne d'une page, hors bandeau (D-666) : la colonne pose la marge `--pad` sur les côtés,
 * qu'un bloc `joined` peut traverser. Faux dans une grille de blocs. Usage interne : Page et DetailPage.
 */
export const PageEdgeContext = createContext(false);

/** Largeur de la colonne (D-214). */
export type PageWidth = "full" | "text";

/** Colonne commune aux zones d'une page : marges `--pad`, 760 px centrée en `text` (D-214). Usage interne. */
export function PageColumn({ width, layout, children }: { width: PageWidth; layout?: string; children: ReactNode }) {
  return <div className={cx("mx-auto box-border w-full px-(--pad)", width === "text" && "max-w-[calc(760px+2*var(--pad))]", layout)}>{children}</div>;
}

/** Squelettes de deux blocs (D-165). Usage interne. */
export function PageSkeleton({ label, divided }: { label?: string | undefined; divided?: boolean }) {
  const block = (w: string) => (
    <div className={cx("flex flex-col gap-2.5", divided ? "py-5 [&+&]:border-t [&+&]:border-line" : "")}>
      <Skeleton width={w} height={14} />
      <Skeleton />
      <Skeleton width="75%" />
    </div>
  );
  return (
    <SkeletonGroup {...(label ? { label } : {})}>
      <div className={cx("flex flex-col", divided ? "" : "gap-6 py-(--pad)")}>
        {block("28%")}
        {block("36%")}
      </div>
    </SkeletonGroup>
  );
}

/** Message d'échec centré avec « Réessayer » (D-085, D-215). Usage interne. */
export function PageError({ onRetry, compact }: { onRetry?: (() => void) | undefined; compact?: boolean }) {
  const m = useMessages();
  return (
    <div role="alert">
      <EmptyState
        size={compact ? "compact" : "default"}
        title={compact ? m.sectionLoadError : m.pageLoadErrorTitle}
        {...(compact ? {} : { description: m.pageLoadErrorText })}
        action={
          <Button size={compact ? "sm" : "md"} {...(onRetry ? { onPress: onRetry } : {})}>
            {m.retry}
          </Button>
        }
      />
    </div>
  );
}

/** État vide décrit par des données ; l'action suit la zone `empty` (D-111). */
export interface PageEmpty {
  title: string;
  description?: string;
  /** Icône de l'app, 32 px (ignorée dans une section, compacte). */
  icon?: ReactNode;
  action?: Action;
}

export function PageEmptyState({ empty, compact }: { empty: PageEmpty; compact?: boolean }) {
  return (
    <EmptyState
      size={compact ? "compact" : "default"}
      title={empty.title}
      {...(empty.description ? { description: empty.description } : {})}
      {...(empty.icon && !compact ? { icon: empty.icon } : {})}
      {...(empty.action ? { action: <ActionBar actions={[{ ...empty.action, primary: true }]} zone="empty" /> } : {})}
    />
  );
}

export interface PageSectionProps {
  /**
   * Titre du bloc, en `h2` (D-213). Sans titre (D-810) : un bloc qui se comprend seul, comme un graphique qui porte son
   * chiffre ; `label` le nomme alors pour le lecteur d'écran.
   */
  title?: string;
  /** Nom accessible d'un bloc sans titre. */
  label?: string;
  /** Un fait court, en gris, sur la ligne du titre : « Production ». Pas une phrase (D-810). */
  meta?: string;
  /**
   * Une explication, quand le titre ne suffit pas (D-810) : elle est dans l'info-bulle d'un « ? » après le titre, au
   * survol et au focus. Elle remplace la phrase sous le titre.
   */
  hint?: string;
  /** Actions du bloc, zone `section` : bouton secondaire `sm`, 2 icônes, « … » (D-113). */
  actions?: ReadonlyArray<Action>;
  /** État de la section, quand elle charge ses données à part (D-216). */
  state?: "ready" | "loading" | "error";
  onRetry?: () => void;
  /** Donné, il remplace le contenu par un état vide compact (D-216). */
  empty?: PageEmpty;
  /**
   * Bloc encadré (D-423) : trait fin, rayon 12 px, marge `--pad`, titre en `--fs-md`. Pour un bloc compact d'une
   * `PageGrid` (un élément suivi, un résumé). Défaut : `false`, bloc sans cadre.
   */
  framed?: boolean;
  /**
   * Pied du bloc (D-423) : collé en bas quand le bloc est plus haut que son contenu (ligne d'une `PageGrid`). Une ligne
   * d'état, une barre d'avancement. Caché pendant le chargement, l'erreur et l'état vide.
   */
  footer?: ReactNode;
  /**
   * Relecture en fond (D-426) : le contenu reste affiché, une barre de 2 px défile en haut du bloc (sous le titre, ou
   * sur le bord haut du cadre avec `framed`) et le bloc porte `aria-busy`. Ignoré hors de l'état `ready`. Défaut : `false`.
   */
  isRefreshing?: boolean;
  /**
   * Contenu accolé (D-658, D-666), comme le tableau d'une `ListPage` : le bloc sort de la marge de la page, son contenu
   * (un `Table`, une `List`) touche les bords gauche et droit ; le titre, les actions, les états et le
   * pied gardent la marge `--pad`. Sous le bandeau, dans une `Page` hors bandeau et dans une `DetailPage`. Ignoré dans
   * une `PageGrid` hors bandeau et avec `framed`. Défaut : `false`.
   */
  joined?: boolean;
  children?: ReactNode;
}

/** Bloc titré de Page et DetailPage (D-213). Ne se replie pas. Encadré et pied collé en bas : D-423. */
export function PageSection({
  title,
  label,
  meta,
  hint,
  actions,
  state = "ready",
  onRetry,
  empty,
  framed = false,
  footer,
  isRefreshing = false,
  joined: joinedProp = false,
  children,
}: PageSectionProps) {
  const id = useId();
  const m = useMessages();
  // Accolé sous le bandeau (D-658) ou dans la colonne d'une page (D-666), et sans cadre.
  const inZone = useInContentZone();
  const atEdge = useContext(PageEdgeContext);
  const joined = joinedProp && (inZone || atEdge) && !framed;
  const refreshing = isRefreshing && state === "ready";
  const body =
    state === "loading" ? (
      <SkeletonGroup>
        <div className="flex flex-col gap-2.5 py-1">
          <Skeleton />
          <Skeleton width="60%" />
        </div>
      </SkeletonGroup>
    ) : state === "error" ? (
      <PageError compact onRetry={onRetry} />
    ) : empty ? (
      <PageEmptyState empty={empty} compact />
    ) : (
      children
    );
  // Le pied ne montre que des données prêtes : il disparaît avec le contenu (chargement, erreur, vide).
  const hasFooter = footer != null && footer !== false && state === "ready" && !empty;
  return (
    <section
      {...(title !== undefined ? { "aria-labelledby": id } : label ? { "aria-label": label } : {})}
      {...(framed ? { "data-framed": "" } : {})}
      {...(joined ? { "data-joined": "" } : {})}
      {...(refreshing ? { "aria-busy": true } : {})}
      className={cx(
        "socle-page-section relative min-w-0",
        offscreenSection,
        // Accolé (D-658) : hors de la marge de la page, le contenu touche les bords.
        joined && "-mx-(--pad)",
        framed && "socle-box rounded-lg border border-line bg-surface p-(--pad)",
        (framed || hasFooter) && "flex flex-col",
      )}
    >
      {refreshing && framed && <ReloadBar placement="overlay" label={m.refreshing} />}
      {(title !== undefined || (actions && actions.length > 0) || (refreshing && !framed)) && (
      <div className={cx("relative flex items-center gap-3", title === undefined && !(actions && actions.length > 0) ? "" : framed ? "mb-2" : "mb-3", joined && "px-(--pad)")}>
        {/* Sans cadre, la barre passe sous l'en-tête, dans l'écart qui le sépare du contenu (D-426). */}
        {refreshing && !framed && (
          <div className="pointer-events-none absolute inset-x-0 top-full mt-1">
            <ReloadBar placement="flush" label={m.refreshing} />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
          {title !== undefined && (
            <h2 id={id} className="m-0 text-md leading-snug font-heading text-fg">
              {title}
            </h2>
          )}
          {meta && <span className="min-w-0 truncate text-sm text-fg-3">{meta}</span>}
          {hint && (
            <Tooltip content={hint} placement="top">
              <RACButton aria-label={hint} className={cx(buttonReset, "inline-grid size-5 shrink-0 cursor-default place-items-center rounded-sm text-fg-3 data-hovered:text-fg", focusRing)}>
                <CircleHelp size={14} />
              </RACButton>
            </Tooltip>
          )}
        </div>
        {actions && actions.length > 0 && state === "ready" && <ActionBar actions={actions} zone="section" {...(title !== undefined ? { subject: title } : label ? { subject: label } : {})} />}
      </div>
      )}
      {/* Contenu prêt : 16 px entre deux blocs, champs comme groupes (D-559). */}
      {state === "ready" && !empty ? (
        // Accolé : `--joined-pad` met le texte des lignes d'une `List` sous le titre (D-666).
        <div className={cx("flex min-w-0 flex-col gap-4", joined && "[--joined-pad:var(--pad)]")}>{body}</div>
      ) : framed || hasFooter || joined ? (
        // Accolé : l'attente, l'erreur et l'état vide restent dans la marge de la page (D-658).
        <div className={cx("min-w-0", joined && "px-(--pad)")}>{body}</div>
      ) : (
        body
      )}
      {hasFooter && (
        <div data-section-footer="" className={cx("mt-auto min-w-0", children != null && children !== false && "pt-3", joined && "px-(--pad)")}>
          {footer}
        </div>
      )}
    </section>
  );
}

/** Colonnes d'une grille de blocs, quand la place le permet (D-403, D-595). */
export type PageGridColumns = 2 | 3 | 4 | "fill" | "main-side";

export interface PageGridProps {
  /**
   * Colonnes égales : 2 (défaut), 3 ou 4. Une colonne garde 240 px au moins ; sinon la grille en prend moins (D-403).
   * `fill` : tableau de cartes du même type, autant de colonnes de 340 px au moins qu'il en tient, à 12 px d'écart (D-540).
   * `main-side` : deux enfants, l'objet principal dans une colonne fluide, puis son assistant ou ses outils dans une
   * colonne latérale de 360 à 420 px. Sous 840 px de grille, la colonne latérale passe sous l'objet (D-595).
   */
  columns?: PageGridColumns;
  /**
   * Trait de 1 px `--line` entre les blocs, sans cadre ni fond (D-656). Pour une grille de blocs de même rang (un élément
   * suivi par bloc) qu'un écart seul ne sépare pas assez. Colonnes 2, 3 ou 4. Hors bandeau : trait au milieu de l'écart
   * de 24 px, aucun au bord. Sous le bandeau : grille accolée comme un tableau, qui touche le bandeau et les bords ;
   * chaque bloc a la marge `--pad`, un trait sous chaque ligne et entre les colonnes. Défaut : `false`.
   */
  dividers?: boolean;
  /** Les blocs : des `PageSection`, des `Card`, un composant du socle. Ils se lisent ligne par ligne. */
  children: ReactNode;
}

/*
 * Seuils mesurés sur la largeur de la grille (container query), pas sur la fenêtre : le panneau de détail réduit la
 * zone principale. n colonnes de 240 px et leurs écarts de 24 px : 504 px pour 2, 768 px pour 3, 1032 px pour 4.
 * 4 colonnes passent à 2, jamais à 3 : quatre cartes font deux lignes de deux, pas trois et une (D-403).
 * `main-side` : 840 px, soit une colonne principale de 420 px au moins à côté d'une colonne latérale de 360 à 420 px
 * (32 % de la grille, bornée) (D-595).
 */
const GRID_COLUMNS: Record<PageGridColumns, string> = {
  2: "@min-[504px]:grid-cols-2",
  3: "@min-[504px]:grid-cols-2 @min-[768px]:grid-cols-3",
  4: "@min-[504px]:grid-cols-2 @min-[1032px]:grid-cols-4",
  fill: "grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))]",
  "main-side": "@min-[840px]:grid-cols-[minmax(0,1fr)_clamp(360px,32%,420px)]",
};

/** Vrai dans le contenu d'une `Page fill` prête : une grille `main-side` y remplit la hauteur (D-595). Usage interne. */
const PageFillContext = createContext(false);

/**
 * Objet principal et colonne latérale qui remplissent la page (`Page fill`) : pas d'écart, un trait sépare les deux
 * colonnes, comme `ChatPage aside` (D-582). Chaque cellule remplit sa hauteur ; son contenu défile seul (D-595).
 */
function MainSideFill({ children }: { children: ReactNode }) {
  const [main, ...side] = Children.toArray(children);
  return (
    <div className="socle-page-grid @container flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        data-page-grid="main-side"
        data-fill=""
        className="grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-[minmax(0,3fr)_minmax(0,2fr)] @min-[840px]:grid-cols-[minmax(0,1fr)_clamp(360px,32%,420px)] @min-[840px]:grid-rows-[minmax(0,1fr)]">
        <div data-grid-cell="main" className="flex min-h-0 min-w-0 flex-col overflow-hidden [&>*]:min-h-0 [&>*]:flex-1">
          {main}
        </div>
        {side.length > 0 && (
          <div
            data-grid-cell="side"
            className="flex min-h-0 min-w-0 flex-col overflow-hidden border-t border-line @min-[840px]:border-t-0 @min-[840px]:border-l [&>*]:min-h-0 [&>*]:flex-1">
            {side}
          </div>
        )}
      </div>
    </div>
  );
}
MainSideFill.displayName = "PageGrid.MainSideFill";

/*
 * Grille à traits (D-656). Chaque bloc est posé dans une cellule qui porte les traits, pas le bloc : `PageSection`
 * contient sa peinture (`offscreenSection`).
 *
 * Hors bandeau : un trait au-dessus de chaque cellule et un à sa gauche, au milieu de l'écart de 24 px. Les traits du
 * bord (première ligne, première colonne) sortent de la grille, qui les rogne : le nombre de colonnes peut changer avec
 * la largeur sans que l'app compte rien. Le rognage laisse 4 px autour pour l'anneau de focus des blocs du bord.
 *
 * Sous le bandeau (D-656, comme un tableau, D-608) : la grille sort de la marge de la page et touche le bandeau et les
 * bords. Pas d'écart : chaque cellule a la marge `--pad`, son texte reste aligné sur celui de la page. Un trait sous
 * chaque cellule (dernière ligne comprise) et un à sa gauche, du bandeau au bas de la dernière ligne ; celui de la
 * première colonne sort de la grille, qui le rogne.
 */
const DIVIDED_CELL = cx(
  "relative flex min-w-0 flex-col [&>*]:flex-1",
  "before:pointer-events-none before:absolute before:inset-x-[-12px] before:top-[-12.5px] before:h-px before:bg-line",
  "after:pointer-events-none after:absolute after:inset-y-[-12px] after:left-[-12.5px] after:w-px after:bg-line",
);
const JOINED_CELL = cx(
  "relative flex min-w-0 flex-col border-b border-line p-(--pad) [&>*]:flex-1",
  "after:pointer-events-none after:absolute after:inset-y-0 after:-left-px after:w-px after:bg-line",
);

function DividedGrid({ columns, children }: { columns: 2 | 3 | 4; children: ReactNode }) {
  const joined = useInContentZone();
  return (
    <div
      className={cx(
        "socle-page-grid @container min-w-0",
        // Accolée sous le bandeau : hors de la marge de la page (`--pad` sur les côtés, 12 px en haut si elle ouvre la page).
        joined && "-mx-(--pad) first:-mt-3",
      )}>
      <div
        data-page-grid={columns}
        data-dividers={joined ? "joined" : ""}
        className={cx("grid grid-cols-1", joined ? "[clip-path:inset(0)]" : "gap-6 [clip-path:inset(-4px)]", GRID_COLUMNS[columns])}>
        {Children.map(children, (child) =>
          child == null || child === false ? null : (
            <div data-grid-cell="" className={joined ? JOINED_CELL : DIVIDED_CELL}>
              {child}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
DividedGrid.displayName = "PageGrid.DividedGrid";

/** Blocs côte à côte dans une page composée, à l'écart des blocs de `Page` (24 px, D-213, D-403). */
export function PageGrid({ columns = 2, dividers = false, children }: PageGridProps) {
  // Sous le bandeau gris, l'écart unique de la zone (D-592).
  const zone = useInContentZone();
  const filling = useContext(PageFillContext);
  if (columns === "main-side" && filling) return <MainSideFill>{children}</MainSideFill>;
  if (dividers && typeof columns === "number")
    return (
      <PageEdgeContext.Provider value={false}>
        <DividedGrid columns={columns}>{children}</DividedGrid>
      </PageEdgeContext.Provider>
    );
  return (
    <PageEdgeContext.Provider value={false}>
    <div className="socle-page-grid @container min-w-0">
      <div data-page-grid={columns} className={cx("grid [&>*]:min-w-0", columns === "fill" ? "content-start gap-3" : cx("grid-cols-1", zone ? ZONE_GAP : "gap-6"), GRID_COLUMNS[columns])}>
        {children}
      </div>
    </div>
    </PageEdgeContext.Provider>
  );
}

/** Barre d'outils d'une ligne : contenu libre à gauche, actions en zone `toolbar` à droite (D-217). Usage interne (Page, ChatPage). */
export function PageToolbar({
  width,
  appearance = "bar",
  toolbar,
  actions,
  actionsLabel,
  onActionError,
  onActionDone,
}: {
  width: PageWidth;
  appearance?: "bar" | "band";
  toolbar?: ReactNode;
  actions?: ReadonlyArray<Action> | undefined;
  actionsLabel?: string | undefined;
  onActionError?: ((action: Action, error: unknown) => void) | undefined;
  onActionDone?: ((action: Action) => void) | undefined;
}) {
  const row = (
    <>
      <div
        data-page-toolbar
        // Le contrôle atteint au clavier défile jusqu'à la vue, anneau compris (D-425) : le navigateur
        // ne fait pas défiler un contrôle à moitié visible.
        onFocus={(e) => (e.target as HTMLElement).scrollIntoView?.({ block: "nearest", inline: "nearest" })}
        className={cx("socle-focus-room flex min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap [scrollbar-width:thin] [&>*]:shrink-0", appearance === "band" ? "gap-1" : "gap-2")}>
        {toolbar}
      </div>
      {actions && actions.length > 0 && (
        <ActionBar
          actions={actions}
          zone="toolbar"
          {...(actionsLabel ? { subject: actionsLabel } : {})}
          {...(onActionError ? { onError: onActionError } : {})}
          {...(onActionDone ? { onDone: onActionDone } : {})}
        />
      )}
    </>
  );
  return (
    <div role="toolbar" {...(actionsLabel ? { "aria-label": actionsLabel } : {})} className={cx("shrink-0", appearance === "bar" && "border-b border-line")}>
      {appearance === "bar" ? (
        <PageColumn width={width} layout="flex items-center gap-2 py-2.5">
          {row}
        </PageColumn>
      ) : (
        // `band` : un bandeau gris carré, sur toute la largeur, un filet dessous, qui sépare les contrôles du contenu
        // (D-532, D-608).
        <div data-zone-band="" className={ZONE_BAND}><BandContext.Provider value={true}>{row}</BandContext.Provider></div>
      )}
    </div>
  );
}

export interface PageProps {
  /** Contenu libre de la barre d'outils, à gauche (filtres, période). Une ligne (D-217). */
  toolbar?: ReactNode;
  /** Actions de la barre, zone `toolbar`, à droite. */
  actions?: ReadonlyArray<Action>;
  /**
   * Aspect de la barre d'outils (D-532). `bar` (défaut) : une ligne sur toute la largeur, filet dessous. `band` : un
   * bandeau gris arrondi dans la marge de la page, qui sépare nettement les contrôles du contenu ; écarts et hauteur de
   * `AppShell contentBar`. Défaut `band` sous un `TopBarActionsProvider` (D-575).
   */
  toolbarAppearance?: "bar" | "band";
  /** Sujet des actions, pour leur nom accessible. */
  actionsLabel?: string;
  onActionError?: (action: Action, error: unknown) => void;
  onActionDone?: (action: Action) => void;
  /** Pied fixe : total, sélection, pagination. */
  footer?: ReactNode;
  /** Défaut `full` ; `text` : colonne de 760 px centrée (D-214). */
  width?: PageWidth;
  /** Le contenu remplit la hauteur sans défiler (D-218). */
  fill?: boolean;
  /**
   * État de la page (D-215). `loading` remplace tout le contenu : seulement quand aucun bloc ne peut se dessiner avant
   * la lecture. Sinon, chaque bloc montre sa propre attente (`PageSection state="loading"`, D-427).
   */
  state?: "ready" | "loading" | "error";
  onRetry?: () => void;
  loadingLabel?: string;
  /**
   * Relecture en fond (D-426) : le contenu reste affiché, une barre de 2 px défile en haut du contenu, sous la barre
   * d'outils, et le contenu porte `aria-busy`. Ignoré hors de l'état `ready`. Défaut : `false`.
   */
  isRefreshing?: boolean;
  /** Fichiers déposés n'importe où sur la page : cadre « Déposez les fichiers pour les ajouter », puis l'app ajoute (D-418). Sans lui, pas de dépôt DOM. */
  onDropFiles?: (files: File[]) => void;
  /** Survol de fichiers vu par l'app (glisser-déposer du système, Tauri) : affiche le cadre (D-418). */
  isDraggingFiles?: boolean;
  /** Texte du cadre de dépôt. Défaut : « Déposez les fichiers pour les ajouter » (`messages.pageDropHere`). */
  dropLabel?: string;
  children: ReactNode;
}

/** Page composée : barre d'outils, contenu, pied (D-217) ; dépôt de fichiers sur toute la page (D-418). */
export function Page({
  toolbar,
  toolbarAppearance,
  actions,
  actionsLabel,
  onActionError,
  onActionDone,
  footer,
  width = "full",
  fill = false,
  state = "ready",
  onRetry,
  loadingLabel,
  isRefreshing = false,
  onDropFiles,
  isDraggingFiles = false,
  dropLabel,
  children,
}: PageProps) {
  const refreshing = isRefreshing && state === "ready";
  const m = useMessages();
  // La barre du haut de l'app reçoit les actions quand elle le permet (D-561) : la barre d'outils ne les dessine pas.
  // Sous un `TopBarActionsProvider` (D-575) : Actualiser monte dans la barre du haut ; les autres actions et la
  // `toolbar` vont dans le bandeau gris, comme `AppShell contentBar` (D-553).
  const { hosted, local } = useTopBarActions(actions, { subject: actionsLabel, onError: onActionError, onDone: onActionDone });
  const barActions = hosted ? local : actions;
  const appearance = toolbarAppearance ?? (hosted ? "band" : "bar");
  const hasBar = toolbar !== undefined || (barActions && barActions.length > 0);
  // La zone sous le bandeau gris : géométrie fixée par le shell (D-592).
  const underBand = useInContentZone();
  // Sans barre, sans bandeau au-dessus et sans contenu qui remplit la page, il n'y a rien à accoler : des blocs aérés (D-810).
  const zone = appearance === "band" && (hasBar || fill || underBand || toolbarAppearance === "band");
  // Dans le contenu d'AppShell sous son bandeau (D-592), déjà mis en marge et encadré : une page `fill` sans bandeau
  // propre n'ajoute ni marge ni cadre, son contenu touche le cadre en haut et sur toute la largeur (D-600).
  const flush = underBand && !zone && fill && state === "ready";
  const { dropProps, showDrop } = useFileDrop({ onDropFiles, isDraggingFiles });
  const content =
    state === "loading" ? (
      <PageSkeleton label={loadingLabel} />
    ) : state === "error" ? (
      <PageError onRetry={onRetry} />
    ) : (
      // Une grille `main-side` remplit la hauteur d'une page `fill` (D-595).
      <PageFillContext.Provider value={fill}>{children}</PageFillContext.Provider>
    );
  return (
    <div className="socle-page relative flex h-full min-h-0 flex-col bg-surface font-sans text-md text-fg" data-dragging={showDrop || undefined} {...dropProps}>
      {hasBar && (
        <PageToolbar
          width={width}
          appearance={appearance}
          toolbar={toolbar}
          actions={barActions}
          actionsLabel={actionsLabel}
          onActionError={onActionError}
          onActionDone={onActionDone}
        />
      )}
      <div
        data-page-content
        {...(refreshing ? { "aria-busy": true } : {})}
        className={cx("min-h-0 flex-1", fill && state === "ready" ? "flex flex-col overflow-hidden" : "socle-focus-scroll overflow-auto")}>
        {refreshing && <ReloadBar placement="flush" label={m.refreshing} />}
        {zone ? (
          // Zone sous le bandeau (D-608) : un contenu qui remplit la page (tableau, schéma) touche le bandeau et les
          // bords, sans cadre ni vide ; des blocs gardent la marge de la page et 12 px entre eux.
          <ContentZoneContext.Provider value={true}>
            {fill && state === "ready" ? (
              <div data-page-flush="" className="flex min-h-0 flex-1 flex-col [&>*]:min-h-0 [&>*]:flex-1">
                {content}
              </div>
            ) : (
              <PageColumn width={width} layout={cx("flex flex-col pt-3 pb-(--pad)", ZONE_GAP)}>
                {content}
              </PageColumn>
            )}
          </ContentZoneContext.Provider>
        ) : flush ? (
          <div data-page-flush="" className="flex min-h-0 flex-1 flex-col [&>*]:min-h-0 [&>*]:flex-1">
            {content}
          </div>
        ) : (
          <PageColumn width={width} layout={cx(fill && state === "ready" ? "flex min-h-0 flex-1 flex-col pt-(--pad) [&>*]:min-h-0 [&>*]:flex-1" : "flex flex-col gap-[30px] py-5")}>
            {/* Hors bandeau, un bloc `joined` traverse la marge de la colonne (D-666). */}
            <PageEdgeContext.Provider value={true}>{content}</PageEdgeContext.Provider>
          </PageColumn>
        )}
      </div>
      {footer !== undefined && (
        <footer className="shrink-0 border-t border-line text-sm text-fg-3 tabular-nums">
          <PageColumn width={width} layout="py-2">
            {footer}
          </PageColumn>
        </footer>
      )}
      {showDrop && <DropOverlay marker="data-page-drop" label={dropLabel ?? m.pageDropHere} />}
    </div>
  );
}

Page.Section = PageSection;
Page.Grid = PageGrid;

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
PageColumn.displayName = "PageColumn";
PageSkeleton.displayName = "PageSkeleton";
PageError.displayName = "PageError";
PageEmptyState.displayName = "PageEmptyState";
PageSection.displayName = "PageSection";
PageGrid.displayName = "PageGrid";
PageToolbar.displayName = "PageToolbar";
Page.displayName = "Page";
