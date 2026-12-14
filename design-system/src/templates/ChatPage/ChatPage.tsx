/*
 * Gabarit d'une page de chat avec un agent. Spec : ChatPage.spec.md. Décision : D-382.
 * Barre d'outils de Page, relevé en enfant, pied aligné sur la colonne de 760 px de ChatTranscript,
 * zone de dépôt de fichiers sur toute la page (DOM, ou survol signalé par l'app).
 * D-610 : zone `plan` (`PlanTracker`), entre les alertes et la question ; son plan déplié passe par-dessus le relevé.
 * D-647 : le pied se centre sur la largeur du relevé, barre de défilement retirée, pour rester aligné sur sa colonne.
 */
import { type CSSProperties, type ReactNode, type Ref, useState } from "react";
import { ChatScrollbarContext } from "../../lib/chatScrollbar";
import { cx } from "../../lib/cx";
import { DropOverlay, useFileDrop } from "../../lib/fileDrop";
import { ActionBar, type Action } from "../../patterns/ActionBar/ActionBar";
import { useMessages } from "../../provider/SocleProvider";
import { PageToolbar } from "../Page/Page";

export interface ChatPageProps {
  /** Le relevé : un `ChatTranscript`. Il prend la hauteur restante et défile seul. */
  children: ReactNode;
  /** Contenu libre de la barre d'outils, à gauche (titre de la conversation). Une ligne, comme `Page`. */
  toolbar?: ReactNode;
  /** Actions de la barre, zone `toolbar`, à droite. */
  actions?: ReadonlyArray<Action>;
  /** Sujet des actions, pour leur nom accessible. */
  actionsLabel?: string;
  onActionError?: (action: Action, error: unknown) => void;
  onActionDone?: (action: Action) => void;
  /** `Alert` liés à la saisie (sauvegarde en échec), au-dessus de la question. */
  alerts?: ReactNode;
  /**
   * Suivi du plan de l'agent (`PlanTracker`), entre les alertes et la question. Il ne défile pas avec le pied : son
   * plan déplié grandit vers le haut, par-dessus le relevé (D-610).
   */
  plan?: ReactNode;
  /** Question ou autorisation de l'agent (`ChoicePrompt`). Bornée à 40 % de la hauteur de la page de chat, 360 px au plus ; elle défile. */
  question?: ReactNode;
  /** La saisie (`ChatComposer`). Absente : conversation en lecture seule. */
  composer?: ReactNode;
  /** La rangée d'options (`ChatOptions`), juste sous la saisie. */
  options?: ReactNode;
  /** Fichiers déposés n'importe où sur la page. Sans lui, pas de dépôt DOM. */
  onDropFiles?: (files: File[]) => void;
  /** Survol de fichiers vu par l'app (glisser-déposer du système, Tauri) : affiche le cadre de dépôt. */
  isDraggingFiles?: boolean;
  /** Texte du cadre de dépôt. Défaut : « Déposez les fichiers pour les joindre » (i18n). */
  dropLabel?: string;
  /**
   * Titre de la conversation (souvent un `InlineEdit`), en tête de la barre, borné à 420 px pour laisser la place
   * au reste de la barre (D-582).
   */
  title?: ReactNode;
  /**
   * `page` (défaut) : la page de chat. `container` : dans une colonne, un panneau ou un cadre étroit ; barre compacte
   * (6 px × 12 px, trait dessous), pied sur toute la largeur avec 12 px de marge, borné à 70 % de la hauteur (D-582).
   */
  layout?: "page" | "container";
  /** Colonne à droite, de la largeur du panneau de détail (`--detail-w`), avec un trait à gauche ; elle défile seule (D-582). */
  aside?: ReactNode;
  /** Nom accessible de `aside`. */
  asideLabel?: string;
  /** La page, pour l'app : zone de dépôt, mesure. Jamais pour changer son rendu. */
  rootRef?: Ref<HTMLDivElement>;
}

/** Page de chat : barre d'outils, relevé, pied aligné sur la colonne du relevé (D-382). */
export function ChatPage({
  children,
  toolbar,
  actions,
  actionsLabel,
  onActionError,
  onActionDone,
  alerts,
  plan,
  question,
  composer,
  options,
  onDropFiles,
  isDraggingFiles = false,
  dropLabel,
  title,
  layout = "page",
  aside,
  asideLabel,
  rootRef,
}: ChatPageProps) {
  const m = useMessages();
  const container = layout === "container";
  const hasBar = title !== undefined || toolbar !== undefined || (actions && actions.length > 0);
  const barContent =
    title !== undefined ? (
      <>
        <div className="min-w-0 max-w-[420px]">{title}</div>
        {toolbar}
      </>
    ) : (
      toolbar
    );
  const { dropProps, showDrop } = useFileDrop({ onDropFiles, isDraggingFiles });
  // Barre de défilement classique du relevé (Windows) : sa colonne se centre sans elle ; le pied fait de même (D-647).
  const [scrollbar, setScrollbar] = useState(0);
  // Question, saisie et options : sous le plan.
  const below = (
    <>
      {question && (
        <div data-chat-page-question="" className="socle-focus-scroll max-h-[min(40cqh,360px)] overflow-auto overscroll-contain empty:hidden">
          {question}
        </div>
      )}
      {(composer || options) && (
        <div>
          {composer}
          {options}
        </div>
      )}
    </>
  );

  return (
    <div ref={rootRef} className={cx("socle-chat-page flex h-full min-h-0 min-w-0 flex-1 bg-surface font-sans text-md text-fg", aside ? "flex-row" : "flex-col")}>
     <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {hasBar &&
        (container ? (
          <div data-chat-page-bar="" className="flex shrink-0 items-center justify-between gap-2 border-line border-b px-3 py-1.5">
            <div className="flex min-w-0 items-center gap-2">{barContent}</div>
            {actions && actions.length > 0 && (
              <ActionBar actions={actions} zone="toolbar" {...(actionsLabel ? { subject: actionsLabel } : {})} {...(onActionError ? { onError: onActionError } : {})} {...(onActionDone ? { onDone: onActionDone } : {})} />
            )}
          </div>
        ) : (
          <PageToolbar
            width="full"
            toolbar={barContent}
            actions={actions}
            actionsLabel={actionsLabel}
            onActionError={onActionError}
            onActionDone={onActionDone}
          />
        ))}
      <div
        data-chat-page-main=""
        data-dragging={showDrop || undefined}
        className="relative flex min-h-0 flex-1 flex-col [container-type:size]"
        style={{ "--chat-scrollbar": `${scrollbar}px` } as CSSProperties}
        {...dropProps}
      >
        <ChatScrollbarContext.Provider value={setScrollbar}>
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </ChatScrollbarContext.Provider>
        {(alerts || plan || question || composer || options) && (
          <div
            data-chat-page-footer=""
            className={cx(
              // Largeur du relevé sans sa barre de défilement : le pied reste aligné sur la colonne (D-647).
              "box-border flex w-[calc(100%-var(--chat-scrollbar))] shrink-0 flex-col gap-2",
              container
                ? "max-h-[70%] px-3 pb-3"
                : "ml-[max(0px,calc((100%-var(--chat-scrollbar)-792px)/2))] max-w-[calc(760px+32px)] px-4 pb-4",
              // Dans un cadre, le pied défile au-delà de 70 % ; avec un plan, seule la partie sous le plan défile,
              // pour que le plan déplié passe au-dessus du pied sans être coupé (D-610).
              container && !plan && "overflow-y-auto",
            )}
          >
            {alerts && <div className="flex flex-col gap-2 empty:hidden">{alerts}</div>}
            {plan && <div data-chat-page-plan="" className="shrink-0 empty:hidden">{plan}</div>}
            {container && plan ? <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">{below}</div> : below}
          </div>
        )}
        {showDrop && <DropOverlay marker="data-chat-page-drop" label={dropLabel ?? m.chatPageDropHere} />}
      </div>
     </div>
      {aside ? (
        <aside aria-label={asideLabel} className="min-h-0 w-(--detail-w) flex-none overflow-y-auto border-line border-l bg-surface">
          {aside}
        </aside>
      ) : null}
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ChatPage.displayName = "ChatPage";
