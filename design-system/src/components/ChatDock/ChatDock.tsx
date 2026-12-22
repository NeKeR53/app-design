/*
 * La saisie et ce qui est posé dessus. Spec : ChatDock.spec.md. Décision : D-742.
 * De haut en bas : le plan, les messages en attente, la question, puis la saisie. Un seul cadre : chaque pièce présente
 * s'ajoute au-dessus de la saisie ; une pièce vide ne prend aucune place.
 */
import { memo, type MemoExoticComponent, type ReactNode } from "react";
import { ChatDockContext } from "../../lib/chatDock";

export interface ChatDockProps {
  /** Plan de l'agent (`PlanTracker`). */
  plan?: ReactNode;
  /** Messages en attente (`MessageQueue`). */
  queue?: ReactNode;
  /** Question ou autorisation de l'agent (`ChoicePrompt`) : 40 % de la hauteur de la page au plus, 360 px au plus ; elle défile. */
  question?: ReactNode;
  /** La saisie (`ChatComposer`). */
  children?: ReactNode;
}

function ChatDockView({ plan, queue, question, children }: ChatDockProps): ReactNode {
  return (
    <div data-chat-dock="" className="relative min-w-0">
      <ChatDockContext.Provider value={true}>
        <div data-chat-dock-plan="" className="socle-dock-piece z-[2]">
          {plan}
        </div>
        <div data-chat-dock-queue="" className="socle-dock-piece">
          {queue}
        </div>
        <div data-chat-dock-question="" className="socle-dock-piece socle-focus-scroll max-h-[min(max(120px,40cqh),360px)] overflow-auto overscroll-contain">
          {question}
        </div>
      </ChatDockContext.Provider>
      {/* Les 10 px glissés sous le cadre de la saisie ; sans pièce, ils sont vides et ne prennent aucune place. */}
      <div aria-hidden="true" data-alone={!children || undefined} className="socle-dock-tail" />
      {children && <div className="relative z-[1] -mt-2.5">{children}</div>}
    </div>
  );
}

/** La saisie, et ce qui est posé dessus : plan, messages en attente, question (D-742). */
export const ChatDock: MemoExoticComponent<(props: ChatDockProps) => ReactNode> = memo(ChatDockView);
/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ChatDock.displayName = "ChatDock";
