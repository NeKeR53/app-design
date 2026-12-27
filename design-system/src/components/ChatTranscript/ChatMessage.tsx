/*
 * Message d'une conversation. Spec : ChatMessage.spec.md. Décision : D-375.
 * Mesures reprises de l'app de référence : bulle de l'utilisateur à droite (80 % au plus), réponse sans bulle,
 * actions 4 px sous la bulle (utilisateur) ou dans la marge basse de la réponse (assistant), au survol et au focus.
 * La modification en place (« Modifier ») vient de la seconde app de référence. L'état d'envoi toujours visible
 * (`delivery`) vient d'Alfred : un message qui part, qui attend son tour ou qui n'est pas parti (D-442).
 */
import { Children, createContext, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Button } from "../Button/Button";
import { CircleAlert, Clock } from "../../icons";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { MessageContextInfo, type ChatMessageContext } from "./MessageContextInfo";

export type ChatMessageRole = "user" | "assistant";

/** État d'envoi d'un message de l'utilisateur, montré en permanence (D-442). */
export type ChatMessageDelivery = "sending" | "queued" | "failed";

export interface ChatMessageProps {
  /** `user` : bulle à droite ; `assistant` : texte sur toute la largeur, sans bulle. */
  role: ChatMessageRole;
  /**
   * Contenu : texte de l'utilisateur, ou `Markdown` de Socle pour une réponse. Vide (`null`, `""`) pour un message de
   * l'utilisateur fait seulement de pièces jointes : pas de bulle, les pièces forment le message (D-615).
   */
  children?: ReactNode;
  /** Pièces jointes, au-dessus de la bulle (vignettes, fichiers). Pas encore remis : contour en pointillés (D-615). */
  attachments?: ReactNode;
  /**
   * Message de l'utilisateur : ce que l'app y a joint pour l'agent, sous un petit « i » à gauche de la bulle (D-888).
   * Sans bulle, à gauche des pièces jointes. Vide ou absent : rien.
   */
  context?: ChatMessageContext[];
  /** Sources citées par une réponse (`SourceList`), sous le texte (D-411). Réponse de l'assistant seulement. */
  sources?: ReactNode;
  /** Actions du message : un `MessageActions`. */
  actions?: ReactNode;
  /** Heure, état d'envoi (« Envoyé ») : en `--fg-3`, au bout de la rangée d'actions. */
  meta?: ReactNode;
  /** Auteur lu par le lecteur d'écran. Défaut : « Vous » ou « Assistant » (i18n). */
  author?: string;
  /**
   * Message de l'utilisateur pas encore remis (D-442) : la rangée d'actions et `meta` restent affichées.
   * `sending` : envoyé, pas encore pris par l'agent : bulle en pointillés sans fond, sans icône : `meta` dit l'envoi
   *   (« Envoi en cours ») et `WorkStatus` reste le seul indicateur qui tourne (D-443, D-457) ;
   * `queued` : bulle en pointillés, horloge avant `meta` (déconseillé : la file reste dans `MessageQueue`, D-443) ;
   * `failed` : icône d'alerte et `meta` en `--danger`. Absent : rangée au survol, comme avant.
   */
  delivery?: ChatMessageDelivery;
}

/** Modification en cours : texte de départ et envoi (fournis par `MessageActions`). */
export interface MessageEdit {
  text: string;
  width: number;
  submit: (text: string) => void | Promise<void>;
  /** Appelé à la fin de la modification (annulée ou envoyée) : rend le focus au bouton « Modifier ». */
  done: () => void;
}

export interface MessageContextValue {
  role: ChatMessageRole;
  /** Message entier : la citation y cherche le passage sélectionné. */
  entry: RefObject<HTMLElement | null>;
  /** Corps affiché : sa largeur sert au champ de modification. */
  body: RefObject<HTMLDivElement | null>;
  startEdit: (edit: MessageEdit) => void;
}

export const MessageContext = createContext<MessageContextValue | null>(null);

/** Rangée d'actions : cachée au repos, visible au survol, au focus et sur écran tactile (D-375), en fondu `--dur-fast` (D-461). */
const actionRow = cx(
  "absolute z-[1] items-center opacity-0 pointer-events-none transition-opacity duration-[var(--dur-fast)] ease-standard",
  "group-hover/msg:pointer-events-auto group-hover/msg:opacity-100 group-focus-within/msg:pointer-events-auto group-focus-within/msg:opacity-100",
  "pointer-coarse:pointer-events-auto pointer-coarse:opacity-100",
);

/** Rangée toujours affichée : un message pas encore remis dit son état sans survol (D-442). */
const pinnedRow = "absolute z-[1] items-center";

/** Icône avant `meta`. Pas de roue pour `sending` : la conversation montre déjà le travail (`WorkStatus`, D-457). */
function DeliveryIcon({ delivery }: { delivery: ChatMessageDelivery }) {
  if (delivery === "sending") return null;
  if (delivery === "queued") return <Clock size={12} aria-hidden="true" />;
  return <CircleAlert size={12} aria-hidden="true" />;
}

export function ChatMessage({ role, children, attachments, context: added, sources, actions, meta, author, delivery }: ChatMessageProps) {
  const m = useMessages();
  const entry = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [edit, setEdit] = useState<MessageEdit | null>(null);
  const user = role === "user";
  // L'état d'envoi ne concerne que les messages de l'utilisateur.
  const pending = user ? delivery : undefined;
  const items = user && added?.length ? added : undefined;
  // Sans texte, les pièces jointes (ou le seul contexte) forment le message : pas de bulle vide sous elles (D-615).
  const bubble = !user || (!attachments && !items) || Children.toArray(children).some((child) => child !== "");
  // Le « i » se pose à gauche de la bulle, sinon des pièces jointes : hors du flux, il ne déplace rien.
  const info = (place: string) => items && !edit && <MessageContextInfo items={items} place={`absolute right-full mr-1 ${place}`} />;
  const beside = (content: ReactNode, place: string) =>
    items ? (
      <div className="relative max-w-full">
        {info(place)}
        {content}
      </div>
    ) : (
      content
    );
  const context: MessageContextValue = { role, entry, body, startEdit: setEdit };
  const close = () => {
    const current = edit;
    setEdit(null);
    current?.done();
  };
  const row =
    actions || meta ? (
      <div
        data-message-actions=""
        className={cx(
          pending ? pinnedRow : actionRow,
          // Pendant la modification, la rangée est cachée mais reste montée : le focus revient sur « Modifier ».
          edit ? "hidden" : "flex",
          user
            ? // 4 px sous la bulle, à droite ; le pont garde le survol entre la bulle et les actions.
              "top-[calc(100%+4px)] right-1.5 before:absolute before:inset-x-0 before:bottom-full before:h-1 before:content-['']"
            : // Dans la marge basse de la réponse, à gauche : près du texte.
              "top-[calc(100%-24px)] left-1.5",
        )}
      >
        {actions}
        {meta && (
          <span
            data-message-meta=""
            className={cx(
              "ms-1.5 inline-flex items-center gap-1 text-sm whitespace-nowrap",
              pending === "failed" ? "text-danger" : "text-fg-3",
            )}
          >
            {pending && <DeliveryIcon delivery={pending} />}
            {meta}
          </span>
        )}
      </div>
    ) : null;

  return (
    <MessageContext.Provider value={context}>
      <article
        ref={entry}
        aria-label={author ?? (user ? m.messageYou : m.messageAssistant)}
        data-role={role}
        data-delivery={pending}
        aria-busy={pending === "sending" || undefined}
        className={cx(
          "group/msg relative font-sans [overflow-wrap:anywhere]",
          user ? "ms-auto mt-2 mb-7 w-fit max-w-[80%]" : "pt-1.5 pb-7 text-md leading-[1.6] text-fg",
        )}
      >
        {user ? (
          <div className="flex flex-col items-end gap-2">
            {attachments &&
              (bubble || edit ? (
                <div className="flex flex-wrap justify-end gap-2">{attachments}</div>
              ) : (
                beside(<div className="flex flex-wrap justify-end gap-2">{attachments}</div>, "top-1/2 -mt-3")
              ))}
            {edit ? (
              <MessageEditor edit={edit} onClose={close} />
            ) : bubble ? (
              beside(
              <div
                ref={body}
                data-message-body=""
                className={cx(
                  "w-fit max-w-full rounded-md text-md leading-[1.6] whitespace-pre-wrap",
                  // Envoyé, pas encore pris (D-443) : contour en pointillés, sans fond, texte normal ; la bulle garde sa
                  // taille. En file (déconseillé dans le relevé, D-443) : pareil, texte en `--fg-2`.
                  pending === "sending"
                    ? "border border-dashed border-line-strong px-3 py-[7px] text-fg"
                    : pending === "queued"
                      ? "border border-dashed border-line-strong px-3 py-[7px] text-fg-2"
                      : "border border-line bg-bubble px-3 py-[7px] text-fg",
                )}
              >
                {children}
              </div>,
              "top-[7px]",
              )
            ) : !attachments && items ? (
              beside(<div className="size-6" />, "top-0")
            ) : null}
          </div>
        ) : (
          <>
            {attachments && <div className="mb-2 flex flex-wrap gap-2">{attachments}</div>}
            {edit ? (
              <MessageEditor edit={edit} onClose={close} />
            ) : (
              <div ref={body} data-message-body="">
                {children}
              </div>
            )}
            {sources && !edit && (
              <div data-message-sources="" className="mt-2">
                {sources}
              </div>
            )}
          </>
        )}
        {row}
      </article>
    </MessageContext.Provider>
  );
}

/** Champ de modification en place : Entrée envoie, Maj+Entrée va à la ligne, Échap annule. */
function MessageEditor({ edit, onClose }: { edit: MessageEdit; onClose: () => void }) {
  const m = useMessages();
  const [text, setText] = useState(edit.text);
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);

  // Focus au bout du texte ; hauteur ajustée au texte.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [text]);

  const send = async () => {
    if (busy || !text.trim()) return;
    setBusy(true);
    try {
      await edit.submit(text);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex max-w-full flex-col items-end gap-2" style={{ width: Math.max(240, edit.width) }}>
      <textarea
        ref={field}
        aria-label={m.messageEdit}
        value={text}
        rows={1}
        readOnly={busy}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape" && !busy) {
            e.preventDefault();
            onClose();
          } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void send();
          }
        }}
        className={cx(
          "socle-box block max-h-[50vh] w-full resize-none overflow-auto rounded-md border border-line-strong bg-field px-3 py-2 font-sans text-md leading-[1.6] text-fg",
          nativeFocusRing,
        )}
      />
      <div className="flex gap-2">
        <Button size="sm" onPress={onClose} isDisabled={busy}>
          {m.messageEditCancel}
        </Button>
        <Button size="sm" variant="primary" onPress={() => void send()} isPending={busy} isDisabled={!text.trim()}>
          {m.messageEditSend}
        </Button>
      </div>
    </div>
  );
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ChatMessage.displayName = "ChatMessage";
