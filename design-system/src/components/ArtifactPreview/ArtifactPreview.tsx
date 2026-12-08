/*
 * Aperçu d'un document HTML produit par l'app (une présentation, un rapport, une page générée par un agent).
 * Spec : ArtifactPreview.spec.md. Décision : D-596.
 * Le document s'affiche dans une iframe isolée (`srcdoc`, bac à sable sans scripts par défaut, politique de sécurité
 * sans réseau), page par page quand il est découpé en slides ; une barre porte la navigation, les actions de l'app et
 * le plein écran.
 */
import { memo, type MemoExoticComponent, type KeyboardEvent, type ReactNode, type Ref, useEffect, useMemo, useRef, useState } from "react";
import { cx } from "../../lib/cx";
import { ReloadBar } from "../../lib/results";
import { useMessages } from "../../provider/SocleProvider";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { IconButton } from "../IconButton/IconButton";
import { ChevronLeft, ChevronRight, Maximize, Minimize } from "../../icons";
import { artifactPolicy, artifactSrcdoc, type ArtifactPaging, DEFAULT_MARKER, splitArtifact } from "./artifactDocument";

export type { ArtifactPaging } from "./artifactDocument";

/** Format de la page : `fill` remplit la zone et défile ; `16:9` et `4:3` gardent la taille d'une slide, réduite pour tenir. */
export type ArtifactAspect = "fill" | "16:9" | "4:3";

/** Taille de dessin d'une slide, en px du document. */
const SLIDE_SIZE: Record<Exclude<ArtifactAspect, "fill">, { width: number; height: number }> = {
  "16:9": { width: 1280, height: 720 },
  "4:3": { width: 1024, height: 768 },
};

export interface ArtifactPreviewProps {
  /** Le HTML produit par l'app : un document entier ou un fragment. Vide : `empty` s'affiche à sa place. */
  html: string;
  /** Nom accessible du document (titre de l'iframe) : « Présentation : Bilan 2026 ». */
  title: string;
  /** Découpage en pages : `none` (défaut), `sections` (chaque `<section>` du corps) ou `marker` (marqueur `marker`). */
  paging?: ArtifactPaging;
  /** Marqueur de page en mode `marker`. Défaut : `<!-- slide -->`. */
  marker?: string;
  /** Page montrée (à partir de 0), contrôlée par l'app. */
  page?: number;
  /** Page montrée au départ, sans contrôle. Défaut : 0. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** `fill` (défaut) : le document remplit la zone et défile. `16:9`, `4:3` : la page garde sa taille de slide, réduite pour tenir, centrée. */
  aspect?: ArtifactAspect;
  /** Permet les scripts du document. Défaut : non. Jamais l'origine de l'app (`allow-same-origin`). */
  allowScripts?: boolean;
  /** Permet les ressources du document en `https:` (images, polices, feuilles). Défaut : non, rien ne sort. */
  allowNetwork?: boolean;
  /** Actions de l'app dans la barre, zone `toolbar` : Publier, Exporter, Copier le HTML. */
  actions?: ReadonlyArray<Action>;
  /** Sujet des actions, pour leur nom accessible. Défaut : `title`. */
  actionsLabel?: string;
  onActionError?: (action: Action, error: unknown) => void;
  onActionDone?: (action: Action) => void;
  /** Le document est en train d'être réécrit (un agent le produit) : barre de 2 px en haut, contenu gardé, `aria-busy`. */
  isUpdating?: boolean;
  /** À la place du document quand `html` est vide : un `EmptyState`, avec ses suggestions. */
  empty?: ReactNode;
  /** L'iframe, pour l'app : focus, impression. Jamais pour changer son rendu. */
  frameRef?: Ref<HTMLIFrameElement>;
}

function ArtifactPreviewView({
  html,
  title,
  paging = "none",
  marker = DEFAULT_MARKER,
  page,
  defaultPage = 0,
  onPageChange,
  aspect = "fill",
  allowScripts = false,
  allowNetwork = false,
  actions,
  actionsLabel,
  onActionError,
  onActionDone,
  isUpdating = false,
  empty,
  frameRef,
}: ArtifactPreviewProps) {
  const m = useMessages();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [ownPage, setOwnPage] = useState(defaultPage);
  const [isFullscreen, setFullscreen] = useState(false);
  const [stage, setStage] = useState<{ width: number; height: number } | null>(null);
  const isEmpty = html.trim() === "";
  // Lecture du document sans l'exécuter : refaite seulement quand le HTML ou le découpage change.
  const document = useMemo(() => (isEmpty ? null : splitArtifact(html, paging, marker)), [html, paging, marker, isEmpty]);
  const total = document?.pages.length ?? 0;
  const wanted = page ?? ownPage;
  const current = total > 0 ? Math.min(Math.max(wanted, 0), total - 1) : 0;
  const policy = artifactPolicy({ allowScripts, allowNetwork });
  const srcdoc = document ? artifactSrcdoc(document, current, policy) : "";

  const go = (next: number) => {
    const bounded = Math.min(Math.max(next, 0), Math.max(total - 1, 0));
    if (bounded === current) return;
    if (page === undefined) setOwnPage(bounded);
    onPageChange?.(bounded);
  };

  // Le plein écran se suit sur l'élément lui-même (l'événement y arrive), pas sur `document` (D-569).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sync = () => setFullscreen(root.ownerDocument.fullscreenElement === root);
    root.addEventListener("fullscreenchange", sync);
    return () => root.removeEventListener("fullscreenchange", sync);
  }, []);

  // Taille de la scène, pour réduire une slide à la place disponible : lue par un ResizeObserver, jamais au rendu (D-570).
  const slide = aspect === "fill" ? null : SLIDE_SIZE[aspect];
  useEffect(() => {
    const node = stageRef.current;
    if (!slide || !node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setStage({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [slide]);

  const toggleFullscreen = () => {
    const root = rootRef.current;
    if (!root) return;
    if (root.ownerDocument.fullscreenElement === root) void root.ownerDocument.exitFullscreen?.();
    else void root.requestFullscreen?.();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (total < 2) return;
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable=true]")) return;
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      go(current + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      go(current - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0);
    } else if (event.key === "End") {
      event.preventDefault();
      go(total - 1);
    }
  };

  const scale = slide && stage ? Math.min(stage.width / slide.width, stage.height / slide.height) : 0;
  const frame = (
    <iframe
      ref={frameRef}
      title={title}
      srcDoc={srcdoc}
      // Sans `allow-same-origin` : le document n'atteint jamais l'app, ses données ni son stockage (D-596).
      sandbox={allowScripts ? "allow-scripts" : ""}
      referrerPolicy="no-referrer"
      data-artifact-page={current}
      className={cx("block border-0 bg-white", slide ? "absolute top-0 left-0 origin-top-left" : "h-full min-h-0 w-full flex-1")}
      style={
        slide
          ? {
              width: slide.width,
              height: slide.height,
              transform: `translate(${((stage?.width ?? 0) - slide.width * scale) / 2}px, ${((stage?.height ?? 0) - slide.height * scale) / 2}px) scale(${scale})`,
              visibility: scale > 0 ? "visible" : "hidden",
            }
          : undefined
      }
    />
  );

  return (
    <div
      ref={rootRef}
      data-artifact-preview=""
      data-fullscreen={isFullscreen || undefined}
      onKeyDown={onKeyDown}
      className="socle-artifact-preview relative flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden bg-surface font-sans text-md text-fg">
      <div role="toolbar" aria-label={actionsLabel ?? title} className="flex min-h-(--row-h) shrink-0 items-center gap-1 border-b border-line px-2 py-1">
        {total > 1 && (
          <div className="flex items-center gap-1">
            {/* Inactif avec une raison : le bouton garde le focus, et le clavier continue de tourner les pages. */}
            <IconButton icon={<ChevronLeft />} label={m.artifactPrevious} {...(current === 0 ? { disabledReason: m.artifactFirst } : {})} onPress={() => go(current - 1)} />
            <span aria-live="polite" className="min-w-14 text-center text-sm text-fg-2 tabular-nums">
              {m.artifactPosition(current + 1, total)}
            </span>
            <IconButton icon={<ChevronRight />} label={m.artifactNext} {...(current === total - 1 ? { disabledReason: m.artifactLast } : {})} onPress={() => go(current + 1)} />
          </div>
        )}
        <div className="min-w-0 flex-1" />
        {actions && actions.length > 0 && (
          <ActionBar
            actions={actions}
            zone="toolbar"
            subject={actionsLabel ?? title}
            {...(onActionError ? { onError: onActionError } : {})}
            {...(onActionDone ? { onDone: onActionDone } : {})}
          />
        )}
        {!isEmpty && (
          <IconButton
            icon={isFullscreen ? <Minimize /> : <Maximize />}
            label={isFullscreen ? m.artifactExitFullscreen : m.artifactFullscreen}
            onPress={toggleFullscreen}
          />
        )}
      </div>
      <div
        ref={stageRef}
        data-artifact-stage=""
        {...(isUpdating ? { "aria-busy": true } : {})}
        className={cx("relative flex min-h-0 flex-1 flex-col overflow-hidden", slide && !isEmpty && "bg-field")}>
        {isUpdating && <ReloadBar placement="overlay" label={m.artifactUpdating} />}
        {isEmpty ? <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto p-(--pad)">{empty}</div> : frame}
      </div>
    </div>
  );
}

/** Sous React.memo : un parent qui se redessine avec les mêmes props ne redessine pas l'aperçu (D-572). */
export const ArtifactPreview: MemoExoticComponent<(props: ArtifactPreviewProps) => ReactNode> = memo(ArtifactPreviewView);
ArtifactPreview.displayName = "ArtifactPreview";
