import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, waitFor, within } from "storybook/test";
import { ChatPage } from "./ChatPage";
import { Alert } from "../../components/Alert/Alert";
import { ChatComposer } from "../../components/ChatComposer/ChatComposer";
import { ChatOptionButton, ChatOptions } from "../../components/ChatComposer/ChatOptions";
import { ChatMessage } from "../../components/ChatTranscript/ChatMessage";
import { ChatTranscript } from "../../components/ChatTranscript/ChatTranscript";
import { ChoicePrompt } from "../../components/ChoicePrompt/ChoicePrompt";
import { Markdown } from "../../components/Markdown/Markdown";
import { WorkSummary } from "../../components/AgentActivity/WorkSummary";
import { ActivityGroup } from "../../components/AgentActivity/AgentActivity";
const meta = {
    title: "Gabarits/ChatPage",
    component: ChatPage,
    parameters: { layout: "fullscreen" },
};
export default meta;
const REPLY = "Le test échoue parce que la date est lue dans le fuseau local.\n\nJe corrige `formatDate` pour lire la date en UTC.";
const actions = () => [
    { id: "new", label: "Nouvelle conversation", onPress: fn() },
    { id: "rename", label: "Renommer", shortcut: "F2", onPress: fn() },
    { id: "archive", label: "Archiver", onPress: fn() },
];
function Messages() {
    return (_jsxs(_Fragment, { children: [_jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 09:03", children: "Corrige le test des dates." }), _jsx(WorkSummary, { durationMs: 42000, toolCount: 2, children: _jsx(ActivityGroup, { items: [
                        { id: "1", kind: "read", verb: "Lu", object: "src/dates.ts" },
                        { id: "2", kind: "edit", verb: "Modifié", object: "src/dates.ts" },
                    ] }) }), _jsx(ChatMessage, { role: "assistant", meta: "09:04", children: _jsx(Markdown, { children: REPLY }) }), _jsx(ChatMessage, { role: "user", meta: "Envoy\u00E9 \u00B7 09:05", children: "Lance aussi le lint." })] }));
}
const QUESTION = (_jsx(ChoicePrompt, { question: "Corriger aussi les avertissements du lint ?", options: [
        { id: "yes", label: "Oui, tout corriger" },
        { id: "no", label: "Non, seulement les erreurs" },
    ], onChoose: fn() }));
/** Page complète, avec les mêmes données dans toutes les stories. */
function Demo(props) {
    const { onAddFiles, ...rest } = props;
    return (_jsx("div", { className: "h-[640px]", children: _jsx(ChatPage, { toolbar: _jsx("span", { className: "font-heading", children: "Corriger le test des dates" }), actions: actions(), actionsLabel: "la conversation", alerts: _jsx(Alert, { tone: "danger", action: { label: "Réessayer", onPress: fn() }, children: "La sauvegarde a \u00E9chou\u00E9." }), question: QUESTION, composer: _jsx(ChatComposer, { placeholder: "R\u00E9pondre\u2026", onSubmit: fn(), ...(onAddFiles ? { onAddFiles } : {}) }), options: _jsx(ChatOptions, { label: "Options de la conversation", start: _jsx("span", { children: "2 fichiers modifi\u00E9s" }), children: _jsx(ChatOptionButton, { label: "Mod\u00E8le avanc\u00E9", value: "Moyen", onPress: fn() }) }), ...rest, children: _jsx(ChatTranscript, { context: "Depuis Notes \u00B7 24/11/2026 09:03", contextDetail: "Mod\u00E8le avanc\u00E9 \u00B7 effort moyen", children: _jsx(Messages, {}) }) }) }));
}
/** Écran complet : barre d'outils, relevé, pied aligné sur la colonne de 760 px (D-382). */
export const Conversation = {
    render: () => _jsx(Demo, {}),
};
/**
 * Dans une zone qui défile (la zone `main` d'AppShell), seul le relevé défile : la page de chat ne dépasse pas, même
 * avec des textes pour lecteur d'écran (`sr-only`, position absolue) au bas d'un long relevé (D-387).
 */
export const SaisieFixe = {
    render: () => (_jsx("div", { "data-testid": "hote", className: "h-[480px] overflow-auto", children: _jsx(ChatPage, { composer: _jsx(ChatComposer, { placeholder: "R\u00E9pondre \u00E0 l'agent\u2026", onSubmit: fn() }), children: _jsxs(ChatTranscript, { children: [Array.from({ length: 40 }, (_, i) => (_jsx(ChatMessage, { role: i % 2 ? "assistant" : "user", children: _jsxs("span", { children: ["Message ", i + 1] }) }, i))), _jsx("span", { className: "sr-only", children: "Termin\u00E9" })] }) }) })),
    play: async ({ canvasElement }) => {
        const hote = within(canvasElement).getByTestId("hote");
        await waitFor(() => expect(hote.scrollHeight).toBe(hote.clientHeight));
    },
};
/** Le pied (alerte, question, saisie, options) a les mêmes bords que la colonne du relevé. */
export const Alignement = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const column = c.getByRole("region", { name: "Conversation" }).firstElementChild;
        const composer = canvasElement.querySelector("[data-chat-page-footer]")?.lastElementChild;
        const a = column.getBoundingClientRect();
        const b = composer.getBoundingClientRect();
        await expect(Math.abs(a.left - b.left)).toBeLessThan(2);
        await expect(Math.abs(a.right - b.right)).toBeLessThan(2);
        await expect(b.width).toBeLessThanOrEqual(760);
        await expect(c.getByRole("toolbar", { name: "la conversation" })).toBeInTheDocument();
    },
};
const LONG_QUESTION = (_jsx(ChoicePrompt, { question: "Quels fichiers faut-il corriger ?", detail: Array.from({ length: 40 }, (_, i) => `src/module-${i + 1}/index.ts`).join("\n"), options: [
        { id: "all", label: "Tous les fichiers" },
        { id: "some", label: "Seulement les fichiers modifiés" },
    ], onChoose: fn() }));
/** Une longue question défile dans sa zone, bornée à 40 % de la hauteur de la page de chat (360 px au plus) ; vide, elle ne prend pas de place. */
export const QuestionLongue = {
    render: () => _jsx(Demo, { question: LONG_QUESTION }),
    play: async ({ canvasElement }) => {
        const zone = canvasElement.querySelector("[data-chat-page-question]");
        const main = canvasElement.querySelector("[data-chat-page-main]");
        await expect(zone.getBoundingClientRect().height).toBeLessThanOrEqual(Math.min(main.clientHeight * 0.4, 360) + 1);
        await expect(zone.scrollHeight).toBeGreaterThan(zone.clientHeight);
        // Le relevé garde de la place.
        const scroller = within(canvasElement).getByRole("region", { name: "Conversation" });
        await expect(scroller.clientHeight).toBeGreaterThan(100);
    },
};
/** Zone de question donnée mais vide (le composant de l'app ne rend rien) : aucun écart. */
export const QuestionVide = {
    render: () => {
        const Nothing = () => null;
        return _jsx(Demo, { question: _jsx(Nothing, {}), alerts: undefined });
    },
    play: async ({ canvasElement }) => {
        const zone = canvasElement.querySelector("[data-chat-page-question]");
        await expect(getComputedStyle(zone).display).toBe("none");
    },
};
const onDropFiles = fn();
const onAddFiles = fn();
function drag(target, type, data) {
    target.dispatchEvent(new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true }));
}
/**
 * Des fichiers qui survolent la page montrent le cadre ; un dépôt sur le relevé appelle `onDropFiles` ;
 * un dépôt sur la saisie est pris par `ChatComposer` seul.
 */
export const DeposerDesFichiers = {
    render: () => _jsx(Demo, { onDropFiles: onDropFiles, onAddFiles: onAddFiles }),
    play: async ({ canvasElement }) => {
        onDropFiles.mockClear();
        onAddFiles.mockClear();
        const c = within(canvasElement);
        const data = new DataTransfer();
        data.items.add(new File(["a"], "notes.txt", { type: "text/plain" }));
        const transcript = c.getByRole("region", { name: "Conversation" });
        drag(transcript, "dragover", data);
        await expect(await c.findByText("Déposez les fichiers pour les joindre")).toBeVisible();
        // Sortie de la page : le cadre disparaît.
        drag(transcript, "dragleave", data);
        await waitFor(() => expect(c.queryByText("Déposez les fichiers pour les joindre")).toBeNull());
        // Dépôt sur le relevé.
        drag(transcript, "dragover", data);
        drag(transcript, "drop", data);
        await expect(onDropFiles).toHaveBeenCalledTimes(1);
        await expect(onDropFiles.mock.calls[0]?.[0]?.[0]?.name).toBe("notes.txt");
        await waitFor(() => expect(c.queryByText("Déposez les fichiers pour les joindre")).toBeNull());
        // Dépôt sur la saisie : ChatComposer le prend, pas de second ajout.
        const box = c.getByRole("textbox");
        drag(box, "dragover", data);
        drag(box, "drop", data);
        await expect(onAddFiles).toHaveBeenCalledTimes(1);
        await expect(onDropFiles).toHaveBeenCalledTimes(1);
    },
};
/** Survol signalé par l'app (glisser-déposer du système, Tauri) : le cadre s'affiche sans événement DOM. */
export const SurvolVenuDuSysteme = {
    render: () => _jsx(Demo, { isDraggingFiles: true }),
    play: async ({ canvasElement }) => {
        const frame = canvasElement.querySelector("[data-chat-page-drop]");
        await expect(frame).toHaveTextContent("Déposez les fichiers pour les joindre");
        await expect(getComputedStyle(frame).pointerEvents).toBe("none");
        await expect(getComputedStyle(frame).borderTopStyle).toBe("dashed");
    },
};
/** Conversation en lecture seule : pas de saisie, le pied ne garde que l'alerte. */
export const SansSaisie = {
    render: () => _jsx(Demo, { composer: undefined, options: undefined, question: undefined, alerts: _jsx(Alert, { children: "Conversation archiv\u00E9e : elle se lit seulement." }) }),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).queryByRole("textbox")).toBeNull();
    },
};
