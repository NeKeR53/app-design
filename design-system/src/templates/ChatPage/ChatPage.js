import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { DropOverlay, useFileDrop } from "../../lib/fileDrop";
import { useMessages } from "../../provider/SocleProvider";
import { PageToolbar } from "../Page/Page";
/** Page de chat : barre d'outils, relevé, pied aligné sur la colonne du relevé (D-382). */
export function ChatPage({ children, toolbar, actions, actionsLabel, onActionError, onActionDone, alerts, question, composer, options, onDropFiles, isDraggingFiles = false, dropLabel, }) {
    const m = useMessages();
    const hasBar = toolbar !== undefined || (actions && actions.length > 0);
    const { dropProps, showDrop } = useFileDrop({ onDropFiles, isDraggingFiles });
    return (_jsxs("div", { className: "socle-chat-page flex h-full min-h-0 flex-col bg-surface font-sans text-md text-fg", children: [hasBar && (_jsx(PageToolbar, { width: "full", toolbar: toolbar, actions: actions, actionsLabel: actionsLabel, onActionError: onActionError, onActionDone: onActionDone })), _jsxs("div", { "data-chat-page-main": "", "data-dragging": showDrop || undefined, className: "relative flex min-h-0 flex-1 flex-col [container-type:size]", ...dropProps, children: [_jsx("div", { className: "flex min-h-0 flex-1 flex-col", children: children }), (alerts || question || composer || options) && (_jsxs("div", { "data-chat-page-footer": "", className: "mx-auto box-border flex w-full max-w-[calc(760px+32px)] shrink-0 flex-col gap-2 px-4 pb-4", children: [alerts && _jsx("div", { className: "flex flex-col gap-2 empty:hidden", children: alerts }), question && (_jsx("div", { "data-chat-page-question": "", className: "socle-focus-scroll max-h-[min(40cqh,360px)] overflow-auto overscroll-contain empty:hidden", children: question })), (composer || options) && (_jsxs("div", { children: [composer, options] }))] })), showDrop && _jsx(DropOverlay, { marker: "data-chat-page-drop", label: dropLabel ?? m.chatPageDropHere })] })] }));
}
