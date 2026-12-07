import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ChoicePrompt } from "./ChoicePrompt";
const meta = {
    title: "Composants/ChoicePrompt",
    component: ChoicePrompt,
    parameters: { layout: "padded" },
    decorators: [(Story) => _jsx("div", { className: "max-w-[760px] bg-surface p-4", children: Story() })],
    args: {
        question: "Quelle base de données utiliser pour les tests ?",
        options: [
            { id: "sqlite", label: "SQLite en mémoire", description: "Rapide, sans service à lancer" },
            { id: "pg", label: "PostgreSQL dans un conteneur" },
            { id: "mock", label: "Données simulées" },
        ],
        onChoose: fn(),
    },
};
export default meta;
/** Question : options numérotées ; un clic ou Entrée sur une option répond. */
export const Question = {
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("region", { name: "Quelle base de données utiliser pour les tests ?" })).toBeInTheDocument();
        await expect(c.getByText("Question de l'agent")).toBeInTheDocument();
        const list = c.getByRole("listbox", { name: "Réponses proposées" });
        await expect(within(list).getAllByRole("option")).toHaveLength(3);
        await userEvent.click(c.getByRole("option", { name: /PostgreSQL/ }));
        await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "pg" });
        await userEvent.keyboard("{ArrowDown}{Enter}");
        await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "mock" });
    },
};
/** Touches 1 à 9 : seulement quand le focus est dans la carte ; ailleurs, la touche reste au champ de saisie. */
export const Touches = {
    render: (args) => (_jsxs(_Fragment, { children: [_jsx("input", { "aria-label": "Message" }), _jsx(ChoicePrompt, { ...args })] })),
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const onChoose = args.onChoose;
        onChoose.mockClear();
        await userEvent.click(c.getByRole("textbox", { name: "Message" }));
        await userEvent.keyboard("2");
        await expect(onChoose).not.toHaveBeenCalled();
        await expect(c.getByRole("textbox", { name: "Message" })).toHaveValue("2");
        await userEvent.tab();
        await expect(c.getByRole("option", { name: /SQLite/ })).toHaveFocus();
        await expect(c.getByRole("option", { name: /SQLite/ })).toHaveAttribute("aria-keyshortcuts", "1");
        await userEvent.keyboard("2");
        await expect(onChoose).toHaveBeenLastCalledWith({ id: "pg" });
        await userEvent.keyboard("3");
        await expect(onChoose).toHaveBeenLastCalledWith({ id: "mock" });
        // Sans option 9 : rien.
        await userEvent.keyboard("9");
        await expect(onChoose).toHaveBeenCalledTimes(2);
    },
};
/** « Autre réponse… » devient un champ : Entrée envoie le texte, Échap referme ; les chiffres y sont du texte. */
export const AutreReponse = {
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const onChoose = args.onChoose;
        onChoose.mockClear();
        await userEvent.click(c.getByRole("button", { name: "Autre réponse…" }));
        const field = c.getByRole("textbox", { name: "Votre réponse" });
        await expect(field).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(c.queryByRole("textbox")).toBeNull();
        await waitFor(() => expect(c.getByRole("button", { name: "Autre réponse…" })).toHaveFocus());
        await userEvent.keyboard("{Enter}");
        await userEvent.keyboard("MySQL 8");
        await expect(onChoose).not.toHaveBeenCalled();
        await expect(c.getByRole("textbox", { name: "Votre réponse" })).toHaveValue("MySQL 8");
        await userEvent.keyboard("{Enter}");
        await expect(onChoose).toHaveBeenCalledWith({ text: "MySQL 8" });
    },
};
/** Autorisation : détail en chasse fixe, pas de réponse libre. */
export const Autorisation = {
    args: {
        kind: "permission",
        question: "Autoriser la commande suivante ?",
        detail: "rm -rf build/",
        options: [
            { id: "once", label: "Autoriser une fois" },
            { id: "always", label: "Toujours autoriser dans ce dossier" },
            { id: "deny", label: "Refuser" },
        ],
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("Autorisation demandée")).toBeInTheDocument();
        await expect(c.getByText("rm -rf build/")).toBeInTheDocument();
        await expect(c.queryByRole("button", { name: "Autre réponse…" })).toBeNull();
    },
};
/** Inactive pendant que l'agent écrit : ni clic ni touche ne répondent. */
export const Inactive = {
    args: { isDisabled: true },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const onChoose = args.onChoose;
        onChoose.mockClear();
        await userEvent.click(c.getByRole("option", { name: /SQLite/ }));
        await expect(onChoose).not.toHaveBeenCalled();
        await expect(c.getByRole("button", { name: "Autre réponse…" })).toBeDisabled();
    },
};
/** Détail repliable au contenu riche (D-448) : l'agent propose de lancer un autre agent ; la mission se lit au dépli. */
export const DetailRepliable = {
    args: {
        question: "Lancer un agent pour corriger le site ?",
        options: [
            { id: "launch", label: "Lancer l'agent" },
            { id: "ignore", label: "Ignorer" },
        ],
        allowOther: false,
        details: {
            label: "Mission proposée",
            content: (_jsxs(_Fragment, { children: [_jsx("p", { className: "m-0 mb-2", children: "Afficher l'erreur de date sous le champ, comme l'API la renvoie." }), _jsxs("ul", { className: "m-0 ps-5", children: [_jsx("li", { children: "Lire le code d'erreur 400." }), _jsx("li", { children: "Ajouter un test du formulaire." })] })] })),
        },
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const toggle = c.getByRole("button", { name: "Mission proposée" });
        await expect(toggle).toHaveAttribute("aria-expanded", "false");
        await expect(c.queryByText("Ajouter un test du formulaire.")).toBeNull();
        await userEvent.click(toggle);
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByRole("region", { name: "Mission proposée" })).toBeInTheDocument();
        await expect(c.getByText("Ajouter un test du formulaire.")).toBeInTheDocument();
        // Les touches 1 à 9 répondent toujours depuis la carte.
        await userEvent.keyboard("1");
        await expect(args.onChoose).toHaveBeenLastCalledWith({ id: "launch" });
    },
};
