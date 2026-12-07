import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { AttachmentChip } from "../AttachmentChip/AttachmentChip";
import { ChatTranscript } from "../ChatTranscript/ChatTranscript";
import { DiffStat } from "../DiffView/DiffView";
import { ActivityGroup, AgentActivity } from "./AgentActivity";
import { AgentMessage } from "./AgentMessage";
import { AgentReport, AgentReportBatch } from "./AgentReport";
const meta = {
    title: "Composants/AgentActivity",
    component: AgentActivity,
    subcomponents: { ActivityGroup },
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "max-w-[760px] bg-surface p-4", children: Story() })],
};
export default meta;
const DONE = [
    { id: "1", kind: "read", verb: "Lu", object: "src/dates.ts" },
    { id: "2", kind: "search", verb: "Recherché", object: "formatDate" },
    { id: "3", kind: "edit", verb: "Modifié", object: "src/dates.ts" },
    { id: "4", kind: "think", verb: "Réflexion" },
    { id: "5", kind: "command", verb: "Exécuté", object: "npm test", detail: "PASS src/dates.test.ts\nTests: 12 passed" },
];
/** Une ligne par outil : icône du type, verbe, objet en police à chasse fixe ; en cours, pas de roue, « En cours » lu (D-391) ; « Échec » en rouge. */
export const Lignes = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(AgentActivity, { kind: "command", verb: "Ex\u00E9cut\u00E9", object: "npm run build" }), _jsx(AgentActivity, { kind: "edit", verb: "Modifi\u00E9", object: "src/app.tsx" }), _jsx(AgentActivity, { kind: "search", verb: "Recherch\u00E9", object: "useMessages" }), _jsx(AgentActivity, { kind: "read", verb: "Lu", object: "README.md" }), _jsx(AgentActivity, { kind: "think", verb: "R\u00E9flexion" }), _jsx(AgentActivity, { kind: "other", verb: "Appel\u00E9", object: "fetch_page" }), _jsx(AgentActivity, { kind: "command", verb: "Ex\u00E9cut\u00E9", object: "npm test", status: "running" }), _jsx(AgentActivity, { kind: "command", verb: "Ex\u00E9cut\u00E9", object: "npm run lint", status: "error" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(getComputedStyle(c.getByText("npm run build")).fontFamily).toBe(getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim());
        const failed = c.getByText("Échec");
        const probe = document.createElement("span");
        probe.style.color = "var(--danger)";
        document.body.append(probe);
        await expect(getComputedStyle(failed).color).toBe(getComputedStyle(probe).color);
        probe.remove();
        const running = canvasElement.querySelector('[data-activity="running"]');
        // Pas de roue : WorkStatus montre déjà le travail en cours (D-391).
        await expect(running.querySelector("[data-spinner]")).toBeNull();
        await expect(running.querySelector("svg")).not.toBeNull();
        await expect(within(running).getByText("En cours")).toHaveClass("sr-only");
    },
};
/** Avec une sortie, la ligne s'ouvre : texte en lecture seule, de 2 à 12 lignes. */
export const Detail = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(AgentActivity, { kind: "command", verb: "Ex\u00E9cut\u00E9", object: "npm test", detail: "PASS src/dates.test.ts" }), _jsx(AgentActivity, { kind: "command", verb: "Ex\u00E9cut\u00E9", object: "npm run build", detail: Array.from({ length: 30 }, (_, i) => `ligne ${i + 1}`).join("\n") })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const [short, long] = c.getAllByRole("button");
        await expect(short).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(short);
        await expect(short).toHaveAttribute("aria-expanded", "true");
        const out = c.getByRole("textbox", { name: "Détail de Exécuté npm test" });
        await expect(out).toHaveAttribute("readonly");
        await expect(out).toHaveAttribute("rows", "2");
        long.focus();
        await userEvent.keyboard("{Enter}");
        await expect(c.getByRole("textbox", { name: "Détail de Exécuté npm run build" })).toHaveAttribute("rows", "12");
    },
};
/** Jusqu'à 3 outils : une ligne chacun, sans résumé. */
export const PeuDOutils = {
    render: () => _jsx(ActivityGroup, { items: DONE.slice(0, 3) }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getAllByText("src/dates.ts")).toHaveLength(2);
        await expect(c.queryByText(/outils exécutés/)).toBeNull();
    },
};
/** Au-delà de 3 : résumé « 5 outils exécutés », replié une fois terminé ; clic, Entrée ou Espace l'ouvrent. */
export const Groupe = {
    render: () => _jsx(ActivityGroup, { items: DONE }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const head = c.getByRole("button", { name: "5 outils exécutés" });
        await expect(head).toHaveAttribute("aria-expanded", "false");
        await expect(c.queryByText("formatDate")).toBeNull();
        await userEvent.click(head);
        await expect(head).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByRole("list", { name: "5 outils exécutés" })).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(head).toHaveAttribute("aria-expanded", "false");
        await userEvent.keyboard(" ");
        await expect(head).toHaveAttribute("aria-expanded", "true");
    },
};
/** Déplié tant qu'un outil tourne, replié à la fin ; « x en cours ». */
export const GroupeEnCours = {
    render: () => {
        const [running, setRunning] = useState(true);
        const items = DONE.map((i, n) => (n === 4 ? { ...i, status: running ? "running" : "done" } : i));
        return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => setRunning(false), children: "Terminer" }), _jsx(ActivityGroup, { items: items })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const head = c.getByRole("button", { name: "5 outils · 1 en cours" });
        await expect(head).toHaveAttribute("aria-expanded", "true");
        await userEvent.click(c.getByRole("button", { name: "Terminer" }));
        await expect(c.getByRole("button", { name: "5 outils exécutés" })).toHaveAttribute("aria-expanded", "false");
    },
};
/**
 * Replié dès deux outils (`groupAbove={1}`, `defaultExpanded={false}`) : une seule ligne donne le nombre d'appels et
 * le nombre en cours, à jour à chaque outil ; dépliée, elle montre une ligne par appel (D-390).
 */
export const UneLigneRepliee = {
    render: () => {
        const [count, setCount] = useState(2);
        const [done, setDone] = useState(false);
        const items = Array.from({ length: count }, (_, n) => ({
            id: String(n),
            kind: "command",
            verb: "Exécuté",
            object: `commande ${n + 1}`,
            status: done || n < count - 2 ? "done" : "running",
        }));
        return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => setCount((n) => n + 1), children: "Outil suivant" }), _jsx("button", { type: "button", onClick: () => setDone(true), children: "Terminer" }), _jsx(ActivityGroup, { items: items, groupAbove: 1, defaultExpanded: false })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        // Deux outils qui tournent : une seule ligne, repliée, sans roue ; le texte dit combien tournent (D-391).
        const head = c.getByRole("button", { name: "2 outils · 2 en cours" });
        await expect(head).toHaveAttribute("aria-expanded", "false");
        await expect(head.querySelector("[data-spinner]")).toBeNull();
        await expect(c.queryByText("commande 1")).toBeNull();
        // Le compte suit en direct, la ligne reste repliée.
        await userEvent.click(c.getByRole("button", { name: "Outil suivant" }));
        await userEvent.click(c.getByRole("button", { name: "Outil suivant" }));
        await expect(c.getByRole("button", { name: "4 outils · 2 en cours" })).toHaveAttribute("aria-expanded", "false");
        // Dépliée : une ligne par appel.
        await userEvent.click(c.getByRole("button", { name: "4 outils · 2 en cours" }));
        await expect(c.getByText("commande 1")).toBeInTheDocument();
        await expect(c.getByText("commande 4")).toBeInTheDocument();
        await userEvent.click(c.getByRole("button", { name: "Terminer" }));
        await expect(c.getByRole("button", { name: "4 outils exécutés" })).toBeInTheDocument();
    },
};
/** `groupAbove={0}` : même un outil seul est une ligne repliée ; sa commande ne se voit qu'une fois dépliée (D-391). */
export const OutilSeulReplie = {
    render: () => {
        const [done, setDone] = useState(false);
        return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => setDone(true), children: "Terminer" }), _jsx(ActivityGroup, { items: [{ id: "1", kind: "command", verb: "Exécuté", object: "npm test", status: done ? "done" : "running" }], groupAbove: 0, defaultExpanded: false })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const head = c.getByRole("button", { name: "1 outil · 1 en cours" });
        await expect(head).toHaveAttribute("aria-expanded", "false");
        await expect(c.queryByText("npm test")).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Terminer" }));
        const doneHead = c.getByRole("button", { name: "1 outil exécuté" });
        await userEvent.click(doneHead);
        await expect(c.getByText("npm test")).toBeInTheDocument();
    },
};
/** Ligne repliée : une icône par type d'outil appelé (console, livre, crayon, dossier, loupe, clé), puis le résumé (D-394). */
export const IconesDesOutils = {
    render: () => (_jsx(ActivityGroup, { groupAbove: 0, defaultExpanded: false, items: [
            { id: "1", kind: "command", verb: "Exécuté", object: "npm test" },
            { id: "2", kind: "read", verb: "Lu", object: "src/dates.ts" },
            { id: "3", kind: "edit", verb: "Modifié", object: "src/dates.ts" },
            { id: "4", kind: "command", verb: "Exécuté", object: "npm run lint" },
            { id: "5", kind: "list", verb: "Listé", object: "src" },
            { id: "6", kind: "search", verb: "Recherché", object: "formatDate", status: "running" },
        ] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const head = c.getByRole("button", { name: "6 outils · 1 en cours" });
        const kinds = head.querySelector("[data-activity-kinds]");
        // Cinq types, chacun une fois, dans l'ordre du premier appel ; décoratives, le nom reste le résumé.
        await expect(kinds.querySelectorAll("svg")).toHaveLength(5);
        await expect(kinds).toHaveAttribute("aria-hidden", "true");
        await userEvent.click(head);
        await expect(c.getByText("src")).toBeInTheDocument();
    },
};
/** Groupe replié : le résumé, en rouge, compte les échecs ; l'outil en échec ne se voit qu'une fois déplié (D-471). */
export const ErreurRepliee = {
    render: () => _jsx(ActivityGroup, { items: [...DONE.slice(0, 4), { id: "5", kind: "command", verb: "Exécuté", object: "npm test", status: "error", detail: "FAIL src/dates.test.ts" }] }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const head = c.getByRole("button", { name: "5 outils exécutés · 1 en échec" });
        await expect(head).toHaveAttribute("aria-expanded", "false");
        await expect(within(head).getByText("5 outils exécutés · 1 en échec")).toHaveClass("text-danger");
        await expect(c.queryByText("Échec")).toBeNull();
        await expect(c.queryByText("npm test")).toBeNull();
        await userEvent.click(head);
        await expect(c.getByText("Échec")).toBeVisible();
        await expect(c.getByText("npm test")).toBeVisible();
        await userEvent.click(head);
        await expect(c.queryByText("npm test")).toBeNull();
    },
};
/** Capture factice, en `data:`, pour les pièces. */
const CAPTURE = "data:image/svg+xml;utf8," +
    encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="#9db4e8"/><stop offset="1" stop-color="#d6c3ef"/></linearGradient></defs><rect width="160" height="100" fill="url(#g)"/></svg>');
const openFile = fn();
/** Objet cliquable (D-384) : l'objet devient un lien ; avec une sortie, un chevron à part l'ouvre. */
export const ObjetCliquable = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(AgentActivity, { kind: "read", verb: "Lu", object: "src/dates.ts", onObjectPress: () => openFile("src/dates.ts") }), _jsx(AgentActivity, { kind: "edit", verb: "Modifi\u00E9", object: "src/app.tsx", detail: "+ return d.toLocaleDateString();\n- return d.toISOString();", onObjectPress: () => openFile("src/app.tsx") }), _jsx(AgentActivity, { kind: "search", verb: "Recherch\u00E9", object: "formatDate" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        openFile.mockClear();
        const read = c.getByRole("button", { name: "src/dates.ts" });
        await userEvent.click(read);
        await expect(openFile).toHaveBeenCalledWith("src/dates.ts");
        await expect(getComputedStyle(read).fontFamily).toBe(getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim());
        // Tab : le lien de la 2e ligne, puis son chevron ; Entrée ouvre la sortie sans ouvrir le fichier.
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "src/app.tsx" })).toHaveFocus();
        await userEvent.tab();
        const toggle = c.getByRole("button", { name: "Sortie de Modifié src/app.tsx" });
        await expect(toggle).toHaveFocus();
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await userEvent.keyboard("{Enter}");
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByRole("textbox", { name: "Détail de Modifié src/app.tsx" })).toBeVisible();
        await expect(openFile).toHaveBeenCalledTimes(1);
        // Sans `onObjectPress`, l'objet reste du texte.
        await expect(c.queryByRole("button", { name: "formatDate" })).toBeNull();
    },
};
/** Pièces dans la sortie (D-384) : sous le texte de `detail` ; une pièce seule suffit à rendre la ligne ouvrable. */
export const Pieces = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(AgentActivity, { kind: "other", verb: "Capture d'\u00E9cran", detail: "Capture enregistr\u00E9e : 1280 \u00D7 800", attachments: _jsx(AttachmentChip, { kind: "image", name: "capture.png", src: CAPTURE }) }), _jsx(AgentActivity, { kind: "other", verb: "G\u00E9n\u00E9r\u00E9", object: "rapport", attachments: _jsxs(_Fragment, { children: [_jsx(AttachmentChip, { kind: "image", name: "graphique.png", src: CAPTURE }), _jsx(AttachmentChip, { kind: "file", name: "rapport.pdf" })] }) })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const [shot, report] = c.getAllByRole("button", { expanded: false });
        await userEvent.click(shot);
        const textbox = c.getByRole("textbox", { name: "Détail de Capture d'écran" });
        const pieces = c.getByRole("group", { name: "Pièces de Capture d'écran" });
        await expect(pieces).toBeVisible();
        // Les pièces viennent sous le texte.
        await expect(textbox.compareDocumentPosition(pieces) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        await userEvent.click(report);
        await expect(c.getByRole("group", { name: "Pièces de Généré rapport" })).toBeVisible();
        await expect(c.queryByRole("textbox", { name: "Détail de Généré rapport" })).toBeNull();
        await expect(c.getByText("rapport.pdf")).toBeVisible();
    },
};
/** État « Arrêté » (D-384) : icône du type, « Arrêté » en `--fg-3` ; compté dans le résumé ; pas gardé visible, groupe replié. */
export const Arrete = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(AgentActivity, { kind: "command", verb: "Ex\u00E9cut\u00E9", object: "npm run dev", status: "stopped" }), _jsx(ActivityGroup, { items: [...DONE.slice(0, 4), { id: "5", kind: "command", verb: "Exécuté", object: "npm run dev", status: "stopped" }] })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const line = canvasElement.querySelector('[data-activity="stopped"]');
        await expect(line.querySelector("[data-spinner]")).toBeNull();
        const label = within(line).getByText("Arrêté");
        await expect(label).not.toHaveClass("sr-only");
        const probe = document.createElement("span");
        probe.style.color = "var(--fg-3)";
        document.body.append(probe);
        await expect(getComputedStyle(label).color).toBe(getComputedStyle(probe).color);
        probe.remove();
        const head = c.getByRole("button", { name: "5 outils exécutés · 1 arrêté" });
        await expect(head).toHaveAttribute("aria-expanded", "false");
        await expect(c.getAllByText("Arrêté")).toHaveLength(1);
        await userEvent.click(head);
        await expect(c.getAllByText("Arrêté")).toHaveLength(2);
    },
};
const SOIXANTE = Array.from({ length: 60 }, (_, i) => ({
    id: String(i + 1),
    kind: "read",
    verb: "Lu",
    object: `src/fichier-${i + 1}.ts`,
}));
/** Beaucoup d'outils dépliés dans un relevé : la liste défile dans sa hauteur bornée, et le relevé ne réserve pas la
 * hauteur de toutes les lignes (les textes cachés des lignes restent dans la liste). */
export const BeaucoupDOutilsDansUnReleve = {
    render: () => (_jsx("div", { className: "h-[420px]", children: _jsx(ChatTranscript, { label: "Conversation", children: _jsx(ActivityGroup, { items: SOIXANTE }) }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "60 outils exécutés" }));
        const list = c.getByRole("list", { name: "60 outils exécutés" });
        await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
        let scroller = list.parentElement;
        while (scroller && !["auto", "scroll"].includes(getComputedStyle(scroller).overflowY))
            scroller = scroller.parentElement;
        if (!scroller)
            throw new Error("zone qui défile du relevé introuvable");
        await expect(scroller.scrollHeight - scroller.clientHeight).toBeLessThan(80);
    },
};
/** Délégation (D-444) : robot, « Confié à **nom** », repliée ; dépliée : mission, cible, modèle et « Ouvrir l'agent ». */
export const Delegation = {
    render: () => {
        const open = fn();
        return (_jsxs(_Fragment, { children: [_jsx(AgentActivity, { kind: "delegate", verb: "Confi\u00E9 \u00E0", object: "Agent API", status: "running", facts: [
                        { label: "Mission", value: "Refuser une date de fin antérieure à la date de début, avec un test de bout en bout." },
                        { label: "Cible", value: "Service des réservations · api" },
                        { label: "Modèle", value: "Modèle avancé · raisonnement moyen" },
                    ], onOpenAgent: open }), _jsx(AgentActivity, { kind: "delegate", verb: "Confi\u00E9 \u00E0", object: "Agent Site", status: "error", facts: [{ label: "Mission", value: "Afficher l'erreur sous le champ." }] }), _jsx(AgentActivity, { kind: "delegate", verb: "Confi\u00E9 \u00E0", object: "Agent Notes" })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("button", { name: /Confié à Agent API/ });
        await expect(row).toHaveAttribute("aria-expanded", "false");
        // Pas de roue pendant le travail de l'agent (D-391) ; le robot est neutre (D-001).
        const running = canvasElement.querySelector('[data-activity="running"]');
        await expect(running.querySelector("[data-spinner]")).toBeNull();
        await expect(getComputedStyle(within(running).getByText("Agent API")).fontWeight).toBe("600");
        await userEvent.click(row);
        await expect(row).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByText("Mission")).toBeInTheDocument();
        await expect(c.getByText("Service des réservations · api")).toBeInTheDocument();
        await userEvent.click(c.getByRole("button", { name: "Ouvrir l'agent" }));
        // Clavier : Entrée replie.
        row.focus();
        await userEvent.keyboard("{Enter}");
        await expect(row).toHaveAttribute("aria-expanded", "false");
        await expect(c.getByText("Échec")).toBeInTheDocument();
        // Sans faits ni action, la ligne n'est pas repliable.
        await expect(c.queryByRole("button", { name: /Agent Notes/ })).toBeNull();
    },
};
/** Échange direct entre deux agents (D-446) : en-tête « Échange A ⇄ B · N messages », messages en retrait, « Arrêter l'échange » (carré plein, D-437). */
const stopExchange = fn();
export const Echange = {
    render: () => (_jsxs(ActivityGroup, { exchange: { agents: ["Agent API", "Agent Site"], onStop: stopExchange }, children: [_jsx(AgentMessage, { from: "Agent API", to: "Agent Site", nature: "question", text: "Le champ dateFin doit-il accepter une date pass\u00E9e ?", time: "16:34" }), _jsx(AgentMessage, { from: "Agent Site", to: "Agent API", nature: "answer", text: "Non : le formulaire la refuse d\u00E9j\u00E0.", time: "16:34", receipt: "Accus\u00E9 de r\u00E9ception \u00E0 16:35" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const header = c.getByRole("button", { name: /Échange Agent API/ });
        await expect(header).toHaveAttribute("aria-expanded", "true");
        await expect(header).toHaveTextContent("2 messages");
        const list = c.getByRole("list");
        await expect(within(list).getAllByRole("listitem")).toHaveLength(2);
        // Les messages sont en retrait sous l'en-tête.
        await expect(list.getBoundingClientRect().left).toBeGreaterThan(header.getBoundingClientRect().left + 16);
        await userEvent.click(c.getByRole("button", { name: "Arrêter l'échange entre Agent API et Agent Site" }));
        await expect(stopExchange).toHaveBeenCalled();
        await userEvent.click(header);
        await expect(c.queryByRole("list")).toBeNull();
    },
};
/** Orchestration complète dans une colonne de conversation : délégations, échange, décision attendue, comptes rendus en lot. */
export const Orchestration = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-1", children: [_jsx(AgentActivity, { kind: "delegate", verb: "Confi\u00E9 \u00E0", object: "Agent API", facts: [{ label: "Mission", value: "Valider les dates côté API." }], onOpenAgent: () => { } }), _jsx(AgentActivity, { kind: "delegate", verb: "Confi\u00E9 \u00E0", object: "Agent Site", facts: [{ label: "Mission", value: "Afficher l'erreur sous le champ." }], onOpenAgent: () => { } }), _jsx("p", { className: "my-2 text-md text-fg", children: "J'ai confi\u00E9 la correction \u00E0 deux agents. Je reprends la main d\u00E8s qu'ils ont fini." }), _jsxs(ActivityGroup, { exchange: { agents: ["Agent API", "Agent Site"], onStop: () => { } }, children: [_jsx(AgentMessage, { from: "Agent API", to: "Agent Site", nature: "question", text: "Le champ dateFin doit-il accepter une date pass\u00E9e ?", time: "16:34" }), _jsx(AgentMessage, { from: "Agent Site", to: "Agent API", nature: "answer", text: "Non : le formulaire la refuse d\u00E9j\u00E0.", time: "16:34" })] }), _jsx(AgentMessage, { from: "Agent API", to: "Conversation principale", nature: "decision", text: "Une date de fin pass\u00E9e : faut-il la refuser (400) ou la ramener \u00E0 aujourd'hui ?", time: "16:34", delivery: "Remis au tour suivant", awaitingReply: true, onReply: () => { } }), _jsxs(AgentReportBatch, { children: [_jsx(AgentReport, { agent: "Agent API", status: "success", durationMs: 65000, toolCount: 4, summary: "Validation des dates ajout\u00E9e c\u00F4t\u00E9 API, avec un test de bout en bout ; la suite de tests passe.", commits: [{ sha: "a1b2c3d4e5", message: "fix(api): valider les dates" }], pullRequests: [{ id: "128", title: "Valider les dates de réservation", onPress: () => { } }], changes: _jsx(DiffStat, { added: 12, removed: 3 }), onOpenAgent: () => { }, defaultExpanded: true }), _jsx(AgentReport, { agent: "Agent Site", status: "failed", durationMs: 8000, toolCount: 0, summary: "L'installation des d\u00E9pendances s'est arr\u00EAt\u00E9e (ETIMEDOUT). Aucune modification.", onOpenAgent: () => { }, onResume: () => { }, resumeNote: "Il repart l\u00E0 o\u00F9 il s'est arr\u00EAt\u00E9 et rend compte \u00E0 l'agent principal.", defaultExpanded: true })] })] })),
};
