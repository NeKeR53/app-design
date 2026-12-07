import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChatMessage } from "./ChatMessage";
import { MessageActions } from "./MessageActions";
import { Markdown } from "../Markdown/Markdown";
import { SourceList } from "../SourceList/SourceList";
const meta = {
    title: "Composants/ChatTranscript/ChatMessage",
    component: ChatMessage,
    subcomponents: { MessageActions },
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "mx-auto max-w-[760px] bg-surface p-4", children: Story() })],
};
export default meta;
const TEXT = "Peux-tu résumer le rapport trimestriel ?";
const quoteSpy = fn();
const editSpy = fn();
const REPLY = "Le chiffre d'affaires progresse de 4 %. Les coûts restent stables.";
/**
 * Les actions cachées ignorent le pointeur (`pointer-events: none`) et le survol simulé ne pose pas `:hover` :
 * le focus les montre, puis le clic agit.
 */
async function press(el) {
    el.focus();
    await userEvent.click(el);
}
/** Compare une couleur calculée à celle d'un token. */
function sameColor(el, token) {
    const probe = document.createElement("div");
    probe.style.background = `var(${token})`;
    document.body.append(probe);
    const ok = getComputedStyle(el).backgroundColor === getComputedStyle(probe).backgroundColor;
    probe.remove();
    return ok;
}
/** Utilisateur : bulle à droite, 85 % au plus, `--surface-side`, rayon 8 px ; actions 4 px sous la bulle, à droite. */
export const Utilisateur = {
    render: () => (_jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 14:02", attachments: _jsx("span", { className: "rounded-md border border-line px-3 py-2 text-sm", children: "rapport.pdf" }), actions: _jsx(MessageActions, { content: TEXT, onEdit: fn() }), children: TEXT })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const article = c.getByRole("article", { name: "Vous" });
        const bubble = article.querySelector("[data-message-body]");
        await expect(sameColor(bubble, "--surface-side")).toBe(true);
        await expect(getComputedStyle(bubble).borderTopLeftRadius).toBe("8px");
        await expect(getComputedStyle(article).maxWidth).toBe("85%");
        const row = article.querySelector("[data-message-actions]");
        const a = article.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        await expect(Math.round(r.top - a.bottom)).toBe(4);
        await expect(Math.round(a.right - r.right)).toBe(6);
        await expect(c.getByText("Envoyé · 14:02")).toBeInTheDocument();
        // Pièce jointe au-dessus de la bulle.
        await expect(c.getByText("rapport.pdf").getBoundingClientRect().bottom).toBeLessThanOrEqual(bubble.getBoundingClientRect().top);
    },
};
/** Assistant : sans bulle, pleine largeur ; actions dans la marge basse, à gauche, près du texte. */
export const Assistant = {
    render: () => (_jsx(ChatMessage, { role: "assistant", meta: "14:03", actions: _jsx(MessageActions, { content: REPLY, onQuote: fn(), onRetry: fn(), onFork: fn() }), children: _jsx(Markdown, { children: REPLY }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const article = c.getByRole("article", { name: "Assistant" });
        const body = article.querySelector("[data-message-body]");
        const row = article.querySelector("[data-message-actions]");
        const a = article.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        await expect(Math.round(a.bottom - r.top)).toBe(24);
        await expect(Math.round(r.left - a.left)).toBe(6);
        await expect(Math.round(r.top - body.getBoundingClientRect().bottom)).toBe(4);
        // Boutons de 24 px, icônes de 12 px, sans espace entre eux.
        const [copy, quote] = within(row).getAllByRole("button");
        await expect(copy.getBoundingClientRect().width).toBe(24);
        await expect(copy.querySelector("svg")?.getAttribute("width")).toBe("12");
        await expect(quote.getBoundingClientRect().left).toBe(copy.getBoundingClientRect().right);
    },
};
/** Au repos, les actions sont cachées ; au clavier, elles s'affichent dès que le focus y entre. */
export const ActionsAuFocus = {
    render: () => (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", children: "Avant" }), _jsx(ChatMessage, { role: "assistant", actions: _jsx(MessageActions, { content: REPLY, onQuote: fn() }), children: REPLY })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = canvasElement.querySelector("[data-message-actions]");
        await expect(getComputedStyle(row).opacity).toBe("0");
        // Fondu des tokens de mouvement : il suit `--dur-fast` et `--ease` (D-014, D-461).
        row.style.setProperty("--dur-fast", "0ms");
        await expect(getComputedStyle(row).transitionDuration).toBe("0s");
        row.style.removeProperty("--dur-fast");
        await expect(getComputedStyle(row).transitionTimingFunction).toBe("cubic-bezier(0.2, 0, 0, 1)");
        c.getByRole("button", { name: "Avant" }).focus();
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "Copier le message" })).toHaveFocus();
        await waitFor(() => expect(getComputedStyle(row).opacity).toBe("1"));
        // Barre d'outils : les flèches passent d'une action à l'autre.
        await expect(c.getByRole("toolbar", { name: "Actions du message" })).toBeInTheDocument();
        await userEvent.keyboard("{ArrowRight}");
        await expect(c.getByRole("button", { name: "Citer dans la réponse" })).toHaveFocus();
    },
};
/** « Copier » copie le texte ; coche et « Copié » dans l'info-bulle pendant 2 s, sans notification. */
export const Copier = {
    render: () => (_jsx(ChatMessage, { role: "assistant", actions: _jsx(MessageActions, { content: REPLY }), children: REPLY })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const write = fn().mockResolvedValue(undefined);
        const original = navigator.clipboard.writeText;
        Object.defineProperty(navigator.clipboard, "writeText", { value: write, configurable: true });
        try {
            await press(c.getByRole("button", { name: "Copier le message" }));
            await expect(write).toHaveBeenCalledWith(REPLY);
            await waitFor(() => expect(c.getByRole("button", { name: "Copié" })).toBeInTheDocument());
            await waitFor(() => expect(within(document.body).getByRole("tooltip")).toHaveTextContent("Copié"));
            await expect(c.getByRole("status")).toHaveTextContent("Copié");
            await waitFor(() => expect(c.getByRole("button", { name: "Copier le message" })).toBeInTheDocument(), { timeout: 3000 });
        }
        finally {
            Object.defineProperty(navigator.clipboard, "writeText", { value: original, configurable: true });
        }
    },
};
/** « Citer » : le passage sélectionné dans le message, sinon tout le message. */
export const Citer = {
    render: () => (_jsx(ChatMessage, { role: "assistant", actions: _jsx(MessageActions, { content: REPLY, onQuote: quoteSpy }), children: _jsx("p", { "data-testid": "texte", className: "m-0", children: REPLY }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const spy = quoteSpy;
        spy.mockClear();
        await press(c.getByRole("button", { name: "Citer dans la réponse" }));
        await expect(spy).toHaveBeenLastCalledWith(REPLY);
        const node = c.getByTestId("texte").firstChild;
        const range = document.createRange();
        range.setStart(node, 0);
        range.setEnd(node, 23);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        await press(c.getByRole("button", { name: "Citer dans la réponse" }));
        await expect(spy).toHaveBeenLastCalledWith("Le chiffre d'affaires p");
        selection?.removeAllRanges();
    },
};
/** « Modifier » en place : un champ remplace la bulle ; Échap annule, Entrée renvoie ; focus rendu à « Modifier ». */
export const Modifier = {
    render: () => (_jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9", actions: _jsx(MessageActions, { content: TEXT, onEdit: editSpy }), children: TEXT })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const spy = editSpy;
        spy.mockClear();
        await press(c.getByRole("button", { name: "Modifier le message" }));
        const field = c.getByRole("textbox", { name: "Modifier le message" });
        await expect(field).toHaveFocus();
        await expect(field).toHaveValue(TEXT);
        await expect(c.queryByText(TEXT, { selector: "[data-message-body]" })).toBeNull();
        await userEvent.keyboard(" Bref.");
        await userEvent.keyboard("{Escape}");
        await expect(c.queryByRole("textbox")).toBeNull();
        await expect(spy).not.toHaveBeenCalled();
        await waitFor(() => expect(c.getByRole("button", { name: "Modifier le message" })).toHaveFocus());
        // Nouvelle modification : Entrée renvoie le texte.
        await press(c.getByRole("button", { name: "Modifier le message" }));
        await userEvent.clear(c.getByRole("textbox", { name: "Modifier le message" }));
        await userEvent.type(c.getByRole("textbox", { name: "Modifier le message" }), "Résume le rapport annuel.");
        await expect(c.getByRole("button", { name: "Envoyer" })).toBeEnabled();
        await userEvent.keyboard("{Enter}");
        await expect(spy).toHaveBeenCalledWith("Résume le rapport annuel.");
        await expect(c.queryByRole("textbox")).toBeNull();
        // Boutons « Annuler » et « Envoyer ».
        await press(c.getByRole("button", { name: "Modifier le message" }));
        await userEvent.click(c.getByRole("button", { name: "Annuler" }));
        await expect(c.queryByRole("textbox")).toBeNull();
    },
};
/** Pendant une réponse : Relancer, Repartir d'ici et Modifier sont inactifs ; Copier et Citer restent actifs. */
export const Inactif = {
    render: () => (_jsx(ChatMessage, { role: "user", actions: _jsx(MessageActions, { content: TEXT, onQuote: fn(), onRetry: fn(), onFork: fn(), onEdit: fn(), isDisabled: true }), children: TEXT })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: "Relancer le message" })).toBeDisabled();
        await expect(c.getByRole("button", { name: "Repartir d'ici" })).toBeDisabled();
        await expect(c.getByRole("button", { name: "Modifier le message" })).toBeDisabled();
        await expect(c.getByRole("button", { name: "Copier le message" })).toBeEnabled();
        await expect(c.getByRole("button", { name: "Citer dans la réponse" })).toBeEnabled();
    },
};
/** Sources citées par la réponse, 8 px sous le texte ; un lien `[1]` du texte ouvre la même source (D-411). */
export const AvecSources = {
    render: () => {
        const open = fn();
        const sources = [
            { id: "s1", title: "Rapport trimestriel", detail: "p. 4", excerpt: "Le chiffre d'affaires progresse de 4 % sur le trimestre." },
            { id: "s2", title: "Budget 2026", detail: "p. 12" },
        ];
        return (_jsx(ChatMessage, { role: "assistant", sources: _jsx(SourceList, { sources: sources, onOpen: (s) => open(s.id) }), children: _jsx(Markdown, { onLinkPress: (href) => open(href.replace("#source-", "s")), children: "Le chiffre d'affaires progresse de 4 % [1](#source-1). Les coûts restent dans le budget [2](#source-2)." }) }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const text = canvasElement.querySelector("[data-message-body]");
        const list = c.getByRole("list", { name: "Sources" });
        const gap = list.getBoundingClientRect().top - text.getBoundingClientRect().bottom;
        await expect(gap).toBeGreaterThanOrEqual(8);
        await expect(gap).toBeLessThanOrEqual(24);
        await expect(c.getAllByRole("button", { name: /^Source/ })).toHaveLength(2);
    },
};
const sendNowSpy = fn();
const removeSpy = fn();
/** Compare une couleur de texte calculée à celle d'un token. */
function sameTextColor(el, token) {
    const probe = document.createElement("div");
    probe.style.color = `var(${token})`;
    document.body.append(probe);
    const ok = getComputedStyle(el).color === getComputedStyle(probe).color;
    probe.remove();
    return ok;
}
/**
 * États d'envoi (D-442, D-443) : un message envoyé pas encore pris (pointillés, sans roue : D-457), qui attend son tour (bulle en pointillés, horloge) ou qui n'est
 * pas parti (alerte, `--danger`). Sa rangée reste affichée sans survol ; un message envoyé garde la rangée au survol.
 */
export const EtatsDEnvoi = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 14:02", actions: _jsx(MessageActions, { content: "Envoy\u00E9" }), children: "Message envoy\u00E9" }), _jsx(ChatMessage, { role: "user", delivery: "sending", meta: "Re\u00E7u \u00B7 pris \u00E0 la prochaine \u00E9tape", actions: _jsx(MessageActions, { content: "Part" }), children: "Message pas encore pris" }), _jsx(ChatMessage, { role: "user", delivery: "queued", meta: "En file \u00B7 part apr\u00E8s ce tour", actions: _jsx(MessageActions, { content: "Attend", onEdit: fn(), onSendNow: sendNowSpy, onRemove: removeSpy }), children: "Message en file" }), _jsx(ChatMessage, { role: "user", delivery: "failed", meta: "Non envoy\u00E9 \u00B7 14:04", actions: _jsx(MessageActions, { content: "Rat\u00E9", onRetry: fn() }), children: "Message non envoy\u00E9" })] })),
    play: async ({ canvasElement }) => {
        const [sent, sending, queued, failed] = Array.from(canvasElement.querySelectorAll("article"));
        const row = (article) => article.querySelector("[data-message-actions]");
        const body = (article) => article.querySelector("[data-message-body]");
        await expect(getComputedStyle(row(sent)).opacity).toBe("0");
        for (const article of [sending, queued, failed])
            await expect(getComputedStyle(row(article)).opacity).toBe("1");
        // Qui part : le message est occupé, sans roue ni icône avant `meta` (D-457).
        await expect(sending.querySelector("[data-spinner]")).toBeNull();
        await expect(sending.querySelector("[data-message-meta] svg")).toBeNull();
        await expect(sending).toHaveAttribute("aria-busy", "true");
        // Envoyé, pas encore pris (D-443) : pointillés, sans fond, texte normal, même taille qu'une bulle envoyée.
        await expect(getComputedStyle(body(sending)).borderTopStyle).toBe("dashed");
        await expect(sameColor(body(sending), "--surface-side")).toBe(false);
        await expect(sameTextColor(body(sending), "--fg")).toBe(true);
        await expect(Math.round(body(sending).getBoundingClientRect().height)).toBe(Math.round(body(sent).getBoundingClientRect().height));
        // En file : pointillés, sans le fond de la bulle, même taille qu'une bulle envoyée.
        await expect(getComputedStyle(body(queued)).borderTopStyle).toBe("dashed");
        await expect(sameColor(body(queued), "--surface-side")).toBe(false);
        await expect(Math.round(body(queued).getBoundingClientRect().height)).toBe(Math.round(body(sent).getBoundingClientRect().height));
        // Non envoyé : l'état se lit en `--danger`.
        await expect(sameTextColor(failed.querySelector("[data-message-meta]"), "--danger")).toBe(true);
    },
};
/** Message en file : « Envoyer maintenant » et « Retirer le message » rappellent l'app, sans survol (D-442). */
export const MessageEnFile = {
    render: () => (_jsx(ChatMessage, { role: "user", delivery: "queued", meta: "En file \u00B7 part apr\u00E8s ce tour", actions: _jsx(MessageActions, { content: "Ajoute un filtre", onEdit: fn(), onSendNow: sendNowSpy, onRemove: removeSpy, isDisabled: true }), children: "Ajoute un filtre par client" })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        sendNowSpy.mockClear();
        removeSpy.mockClear();
        // Inactif pendant la réponse : Modifier l'est, pas les actions de la file.
        await expect(c.getByRole("button", { name: "Modifier le message" })).toBeDisabled();
        await userEvent.click(c.getByRole("button", { name: "Envoyer maintenant" }));
        await expect(sendNowSpy).toHaveBeenCalledOnce();
        await userEvent.click(c.getByRole("button", { name: "Retirer le message" }));
        await expect(removeSpy).toHaveBeenCalledOnce();
    },
};
