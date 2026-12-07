import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { flushSync } from "react-dom";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChatTranscript } from "./ChatTranscript";
import { ChatMessage } from "./ChatMessage";
import { MessageActions } from "./MessageActions";
import { EmptyState } from "../EmptyState/EmptyState";
import { Markdown } from "../Markdown/Markdown";
import { ActivityGroup } from "../AgentActivity/AgentActivity";
import { WorkStatus } from "../AgentActivity/WorkStatus";
import { WorkSummary } from "../AgentActivity/WorkSummary";
import { ChoicePrompt } from "../ChoicePrompt/ChoicePrompt";
const meta = {
    title: "Composants/ChatTranscript",
    component: ChatTranscript,
    subcomponents: { ChatMessage, MessageActions },
};
export default meta;
const REPLY = "Le test échoue parce que la date est lue dans le fuseau local.\n\n```\nnpm test -- dates\n```\n\nJe corrige `formatDate` pour lire la date en UTC.";
/** Distance entre le bas du contenu et le bas de la zone visible. */
function fromBottom(el) {
    return el.scrollHeight - el.scrollTop - el.clientHeight;
}
function Exchange({ n }) {
    return (_jsxs(_Fragment, { children: [_jsx(ChatMessage, { role: "user", actions: _jsx(MessageActions, { content: `Question ${n}` }), meta: "Envoy\u00E9", children: `Question ${n} : pourquoi le test des dates échoue-t-il ?` }), _jsx(ChatMessage, { role: "assistant", actions: _jsx(MessageActions, { content: REPLY }), children: _jsx(Markdown, { children: REPLY }) })] }));
}
/** Écran complet : colonne de 760 px, bulle à droite, réponse sans bulle, travail replié, question au-dessus de la saisie. */
/** Défilement fait par l'utilisateur : un geste (molette), puis le défilement. Sans geste, c'est le navigateur (D-397). */
function userScroll(scroller, top) {
    scroller.dispatchEvent(new WheelEvent("wheel", { bubbles: true, deltaY: top < scroller.scrollTop ? -100 : 100 }));
    scroller.scrollTop = top;
    scroller.dispatchEvent(new Event("scroll"));
}
export const Conversation = {
    render: () => (_jsxs("div", { className: "flex h-[640px] flex-col bg-surface", children: [_jsxs(ChatTranscript, { children: [_jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 14:02", actions: _jsx(MessageActions, { content: "Corrige le test des dates.", onEdit: fn(), onRetry: fn(), onFork: fn() }), children: "Corrige le test des dates." }), _jsx(WorkSummary, { durationMs: 42000, toolCount: 4, children: _jsx(ActivityGroup, { items: [
                                { id: "1", kind: "read", verb: "Lu", object: "src/dates.ts" },
                                { id: "2", kind: "search", verb: "Recherché", object: "formatDate" },
                                { id: "3", kind: "edit", verb: "Modifié", object: "src/dates.ts" },
                                { id: "4", kind: "command", verb: "Exécuté", object: "npm test", detail: "PASS src/dates.test.ts\nTests: 12 passed" },
                            ] }) }), _jsx(ChatMessage, { role: "assistant", meta: "14:03", actions: _jsx(MessageActions, { content: REPLY, onQuote: fn(), onFork: fn() }), children: _jsx(Markdown, { children: REPLY }) }), _jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 14:05", actions: _jsx(MessageActions, { content: "Lance aussi le lint." }), children: "Lance aussi le lint." }), _jsx(ActivityGroup, { items: [{ id: "a", kind: "command", verb: "Exécuté", object: "npm run lint", status: "running" }] }), _jsx(WorkStatus, { phase: "tool", toolName: "npm run lint", startedAt: Date.now() - 12000 })] }), _jsx("div", { className: "mx-auto w-full max-w-[760px] px-4 pb-4", children: _jsx(ChoicePrompt, { question: "Corriger aussi les avertissements du lint ?", options: [
                        { id: "yes", label: "Oui, tout corriger" },
                        { id: "no", label: "Non, seulement les erreurs" },
                    ], onChoose: fn() }) })] })),
};
/**
 * Un message qui part pendant que l'agent travaille (D-457) : la bulle en pointillés et « Envoi en cours » disent l'envoi ;
 * `WorkStatus` est le seul indicateur qui tourne. Une seule roue dans le relevé.
 */
export const EnvoiSansRoue = {
    render: () => (_jsx("div", { className: "flex h-[420px] flex-col bg-surface", children: _jsxs(ChatTranscript, { children: [_jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 14:02", actions: _jsx(MessageActions, { content: "Corrige le test des dates." }), children: "Corrige le test des dates." }), _jsx(ChatMessage, { role: "assistant", meta: "14:03", actions: _jsx(MessageActions, { content: REPLY }), children: _jsx(Markdown, { children: REPLY }) }), _jsx(ChatMessage, { role: "user", delivery: "sending", meta: "Envoi en cours \u00B7 14:05", actions: _jsx(MessageActions, { content: "Lance aussi le lint." }), children: "Lance aussi le lint." }), _jsx(WorkStatus, { phase: "thinking", startedAt: Date.now() - 2000 })] }) })),
    play: async ({ canvasElement }) => {
        const sending = canvasElement.querySelector("article[data-delivery='sending']");
        // La bulle dit l'envoi : pointillés, mention, `aria-busy` ; pas de roue dans le message.
        await expect(getComputedStyle(sending.querySelector("[data-message-body]")).borderTopStyle).toBe("dashed");
        await expect(within(sending).getByText("Envoi en cours · 14:05")).toBeVisible();
        await expect(sending).toHaveAttribute("aria-busy", "true");
        await expect(sending.querySelector("[data-spinner]")).toBeNull();
        // Une seule roue dans le relevé : celle de `WorkStatus`.
        await expect(canvasElement.querySelectorAll("[data-spinner]")).toHaveLength(1);
    },
};
/** Sans message : l'emplacement vide reçoit un `EmptyState`. */
export const Vide = {
    render: () => (_jsx("div", { className: "flex h-[400px] flex-col bg-surface", children: _jsx(ChatTranscript, { empty: _jsx(EmptyState, { title: "Nouvelle conversation", description: "Posez une question pour commencer." }) }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { name: "Nouvelle conversation" })).toBeVisible();
        await expect(c.getByRole("region", { name: "Conversation" })).toHaveAttribute("tabindex", "0");
    },
};
/** Relevé de démonstration : « Ajouter du texte » prolonge la réponse, « Envoyer » change `followKey`. */
function Streaming({ onEarlier, height = "h-[420px]" }) {
    const [chunks, setChunks] = useState(1);
    const [blocks, setBlocks] = useState(0);
    const [sent, setSent] = useState(0);
    const [earlier, setEarlier] = useState(false);
    return (_jsxs("div", { className: `flex ${height} flex-col bg-surface`, children: [_jsxs("div", { className: "flex gap-2 p-2", children: [_jsx("button", { type: "button", onClick: () => setChunks((n) => n + 1), children: "Ajouter du texte" }), _jsx("button", { type: "button", onClick: () => setSent((n) => n + 1), children: "Envoyer" }), _jsx("button", { type: "button", onClick: () => flushSync(() => setBlocks((n) => n + 1)), children: "Ajouter un grand bloc" })] }), _jsxs(ChatTranscript, { followKey: sent, hasEarlier: !earlier, onShowEarlier: () => {
                    onEarlier?.();
                    setEarlier(true);
                }, children: [earlier && [1, 2, 3].map((n) => _jsx(Exchange, { n: n }, `old-${n}`)), [4, 5, 6].map((n) => (_jsx(Exchange, { n: n }, n))), _jsxs(ChatMessage, { role: "assistant", children: [Array.from({ length: chunks }, (_, i) => (_jsxs("p", { className: "m-0 mb-3", children: ["Fragment ", i + 1, " de la r\u00E9ponse en cours, assez long pour occuper plusieurs lignes dans la colonne de la conversation."] }, i))), Array.from({ length: blocks }, (_, i) => (_jsxs("div", { className: "mb-3 h-[400px] rounded-md bg-surface-side p-3", children: ["Grand bloc ", i + 1] }, `bloc-${i}`)))] })] })] }));
}
/**
 * Collé en bas à moins de 100 px ; remonté, un nouveau contenu montre « Nouveaux messages » ;
 * le bouton ramène en bas et recolle ; un envoi (`followKey`) recolle aussi (Q10 A).
 */
export const CollageEnBas = {
    render: () => _jsx(Streaming, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const scroller = c.getByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        // En bas : le relevé suit la réponse, sans bouton.
        await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
        // Remonté : le relevé ne bouge pas, le bouton apparaît.
        userScroll(scroller, 0);
        await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        const button = await c.findByRole("button", { name: "Nouveaux messages" });
        await expect(scroller.scrollTop).toBe(0);
        await userEvent.click(button);
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
        await expect(scroller).toHaveFocus();
        // Recollé : la suite est suivie de nouveau.
        await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        // Un envoi ramène en bas, même remonté.
        userScroll(scroller, 0);
        await userEvent.click(c.getByRole("button", { name: "Envoyer" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
    },
};
/** À moins de 100 px du bas, on reste collé : la réponse est suivie. */
export const SeuilDeCollage = {
    render: () => _jsx(Streaming, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const scroller = c.getByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        userScroll(scroller, scroller.scrollHeight - scroller.clientHeight - 60);
        await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
    },
};
/**
 * En bas, un grand bloc arrive juste après un défilement du relevé, avant que l'événement de ce défilement soit lu :
 * le relevé reste collé (D-389). Avant la correction, l'événement lu après la croissance (400 px du bas) décrochait
 * le suivi et « Nouveaux messages » apparaissait sans que l'utilisateur ait remonté.
 */
export const GrandBlocApresDefilement = {
    render: () => _jsx(Streaming, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const scroller = c.getByRole("region", { name: "Conversation" });
        const big = c.getByRole("button", { name: "Ajouter un grand bloc" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        for (let round = 0; round < 3; round++) {
            // Un grand bloc : le relevé le suit en défilant. L'événement de ce défilement n'est lu qu'à l'image suivante…
            big.click();
            await new Promise((resolve) => {
                const tick = () => (fromBottom(scroller) < 2 ? resolve() : setTimeout(tick, 0));
                setTimeout(tick, 0);
            });
            // … et le bloc suivant est rendu avant, dès la tâche d'après.
            big.click();
            await new Promise((resolve) => setTimeout(resolve, 120));
            await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
            await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
        }
        // Remonté pour de bon : le relevé reste sur ce qu'on lit.
        userScroll(scroller, 0);
        big.click();
        await c.findByRole("button", { name: "Nouveaux messages" });
        await expect(scroller.scrollTop).toBe(0);
    },
};
/**
 * Zone de reprise : le dernier tiers de la hauteur visible, 100 px au moins (D-396). Remonté de 200 px dans un relevé
 * de 860 px de haut, la fin reste à l'écran : le relevé suit encore. Remonté de plus d'un tiers, il reste sur ce qu'on
 * lit ; un envoi le ramène en bas.
 */
export const ZoneDeReprise = {
    render: () => _jsx(Streaming, { height: "h-[900px]" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const scroller = c.getByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(scroller.clientHeight).toBeGreaterThan(600);
        // Assez de contenu pour remonter de plus d'une demi-hauteur.
        while (scroller.scrollHeight - scroller.clientHeight < scroller.clientHeight)
            await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        // Un peu plus haut que 100 px, mais dans le dernier tiers : le suivi continue.
        userScroll(scroller, scroller.scrollHeight - scroller.clientHeight - 200);
        await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
        // Au-delà du tiers : le relevé reste sur ce qu'on lit…
        userScroll(scroller, scroller.scrollHeight - scroller.clientHeight - scroller.clientHeight / 2);
        const kept = scroller.scrollTop;
        await userEvent.click(c.getByRole("button", { name: "Ajouter du texte" }));
        await c.findByRole("button", { name: "Nouveaux messages" });
        await expect(scroller.scrollTop).toBe(kept);
        // … et un envoi le ramène en bas.
        await userEvent.click(c.getByRole("button", { name: "Envoyer" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
    },
};
/** « Afficher les messages précédents » : les anciens messages s'ajoutent en haut, la lecture ne saute pas. */
export const MessagesPrecedents = {
    render: () => _jsx(Streaming, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const scroller = c.getByRole("region", { name: "Conversation" });
        userScroll(scroller, 0);
        const target = c.getByText(/^Question 4 :/);
        const before = target.getBoundingClientRect().top;
        await userEvent.click(c.getByRole("button", { name: "Afficher les messages précédents" }));
        await expect(c.getByText(/^Question 1 :/)).toBeInTheDocument();
        await waitFor(() => expect(Math.abs(target.getBoundingClientRect().top - before)).toBeLessThan(60));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
    },
};
/** La fin d'une réponse est lue poliment, une fois ; rien pendant l'écriture. */
export const AnnonceDeFin = {
    render: () => {
        const [done, setDone] = useState(false);
        return (_jsxs("div", { className: "flex h-[300px] flex-col bg-surface", children: [_jsx("button", { type: "button", onClick: () => setDone(true), children: "Terminer" }), _jsx(ChatTranscript, { announce: done ? "Réponse terminée" : "", children: _jsx(ChatMessage, { role: "assistant", children: "R\u00E9ponse en cours\u2026" }) })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const live = canvasElement.querySelector('[aria-live="polite"]');
        await expect(live).toHaveTextContent("");
        await userEvent.click(c.getByRole("button", { name: "Terminer" }));
        await expect(live).toHaveTextContent("Réponse terminée");
    },
};
/** Ligne de contexte en tête du relevé ; son détail s'ouvre en info-bulle au focus clavier (D-382). */
export const LigneDeContexte = {
    render: () => (_jsx("div", { className: "flex h-[360px] flex-col bg-surface", children: _jsx(ChatTranscript, { context: "Depuis Notes \u00B7 24/11/2026 09:03", contextDetail: "Mod\u00E8le avanc\u00E9 \u00B7 effort moyen", children: _jsx(Exchange, { n: 1 }) }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const line = c.getByText("Depuis Notes · 24/11/2026 09:03");
        const scroller = c.getByRole("region", { name: "Conversation" });
        // La ligne défile avec les messages : elle est dans la zone défilante, avant le premier message.
        await expect(scroller.contains(line)).toBe(true);
        await expect(line.compareDocumentPosition(c.getAllByRole("article")[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        // Tab : la zone défilante, puis la ligne de contexte.
        await userEvent.tab();
        await expect(scroller).toHaveFocus();
        await userEvent.tab();
        await expect(line).toHaveFocus();
        const tip = await within(document.body).findByRole("tooltip");
        await expect(tip).toHaveTextContent("Modèle avancé · effort moyen");
    },
};
/** Conversation vide : pas de ligne de contexte. */
export const ContexteVide = {
    render: () => (_jsx("div", { className: "flex h-[300px] flex-col bg-surface", children: _jsx(ChatTranscript, { context: "Depuis Notes \u00B7 24/11/2026 09:03", empty: _jsx(EmptyState, { title: "Nouvelle conversation" }) }) })),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).queryByText("Depuis Notes · 24/11/2026 09:03")).toBeNull();
    },
};
/** Banc des positions (D-397) : quitter la conversation et y revenir, des messages qui arrivent, une largeur qui change. */
function Retour({ id }) {
    const [shown, setShown] = useState(true);
    const [count, setCount] = useState(30);
    const [narrow, setNarrow] = useState(false);
    return (_jsxs("div", { className: "flex h-[480px] flex-col gap-2 p-2", children: [_jsxs("div", { className: "flex gap-2", children: [_jsx("button", { type: "button", onClick: () => setShown((v) => !v), children: "Basculer" }), _jsx("button", { type: "button", onClick: () => setCount((n) => n + 3), children: "Nouveaux" }), _jsx("button", { type: "button", onClick: () => setNarrow((v) => !v), children: "Largeur" })] }), _jsx("div", { className: narrow ? "min-h-0 w-[360px] flex-1" : "min-h-0 w-full flex-1", children: shown ? (_jsx(ChatTranscript, { scrollKey: id, children: Array.from({ length: count }, (_, i) => (_jsx(ChatMessage, { role: i % 2 ? "assistant" : "user", children: _jsxs("p", { children: ["Message ", i + 1, ". Un texte assez long pour passer \u00E0 la ligne quand la colonne r\u00E9tr\u00E9cit, comme une r\u00E9ponse d'agent avec plusieurs phrases \u00E0 lire."] }) }, i))) })) : (_jsx("p", { children: "Autre page" })) })] }));
}
/** Remonté, on quitte puis on revient : même endroit, même avec des messages arrivés entre-temps (D-397). */
export const RetourMemeEndroit = {
    render: () => _jsx(Retour, { id: "retour-endroit" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        let scroller = c.getByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        userScroll(scroller, 300);
        await userEvent.click(c.getByRole("button", { name: "Basculer" }));
        await userEvent.click(c.getByRole("button", { name: "Nouveaux" }));
        await userEvent.click(c.getByRole("button", { name: "Basculer" }));
        scroller = await c.findByRole("region", { name: "Conversation" });
        await waitFor(() => expect(scroller.scrollTop).toBe(300));
    },
};
/** En bas, on quitte, des messages arrivent, on revient : toujours en bas, les nouveaux messages à l'écran (D-397). */
export const RetourEnBas = {
    render: () => _jsx(Retour, { id: "retour-bas" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        let scroller = c.getByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await userEvent.click(c.getByRole("button", { name: "Basculer" }));
        await userEvent.click(c.getByRole("button", { name: "Nouveaux" }));
        await userEvent.click(c.getByRole("button", { name: "Basculer" }));
        scroller = await c.findByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Nouveaux" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
    },
};
/** En bas, la largeur change (panneau qui s'ouvre) et le navigateur déplace la vue : le suivi continue (D-397). */
export const LargeurEtNavigateur = {
    render: () => _jsx(Retour, { id: "largeur" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const scroller = c.getByRole("region", { name: "Conversation" });
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await userEvent.click(c.getByRole("button", { name: "Largeur" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        // Défilement fait par le navigateur seul, sans geste : il ne décroche pas le suivi.
        scroller.scrollTop = 0;
        scroller.dispatchEvent(new Event("scroll"));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await userEvent.click(c.getByRole("button", { name: "Nouveaux" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
        await expect(c.queryByRole("button", { name: "Nouveaux messages" })).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Largeur" }));
        await waitFor(() => expect(fromBottom(scroller)).toBeLessThan(2));
    },
};
