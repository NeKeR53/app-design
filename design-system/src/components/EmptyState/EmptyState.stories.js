import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "react-aria-components/Button";
import { expect, fn, userEvent, within } from "storybook/test";
import { EmptyState } from "./EmptyState";
import { Link } from "../Link/Link";
/** Icône d'app pour l'exemple (dossier). */
const Folder = () => (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: _jsx("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }) }));
/** En attendant le `Button` de Socle (P1) : bouton principal de démonstration. */
const Primary = ({ onPress }) => (_jsx(Button, { ...(onPress ? { onPress } : {}), className: "socle-btn h-(--row-h) rounded-md bg-fg px-3 text-md font-medium text-surface", children: "Nouveau projet" }));
const meta = {
    title: "Composants/EmptyState",
    component: EmptyState,
    parameters: { layout: "padded" },
    args: { title: "Aucun projet", description: "Créez un projet pour suivre ses tâches et son équipe.", icon: _jsx(Folder, {}) },
};
export default meta;
/** Icône de 32 px, titre, phrase, action principale (D-166). */
export const ParDefaut = {
    render: (args) => {
        const onPress = fn();
        return _jsx(EmptyState, { ...args, action: _jsx(Primary, { onPress: onPress }) });
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { level: 2, name: "Aucun projet" })).toBeVisible();
        const icon = canvasElement.querySelector("svg");
        await expect(Math.round(icon.getBoundingClientRect().width)).toBe(32);
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "Nouveau projet" })).toHaveFocus();
    },
};
/** Sans action ni icône. */
export const Minimal = { render: () => _jsx(EmptyState, { title: "Aucune note" }) };
/** Taille compacte, pour un panneau : l'icône n'est pas affichée. */
export const Compact = {
    args: { size: "compact", title: "Aucune pièce jointe", description: "Déposez un fichier ici." },
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelector("svg")).toBeNull();
    },
};
/** Phrase avec un `Link` (action secondaire) ; titre de niveau 3 dans une page qui a déjà un `h2`. Même apparence. */
export const AvecLien = {
    args: {
        headingLevel: 3,
        description: (_jsxs(_Fragment, { children: ["Cr\u00E9ez un projet ou ", _jsx(Link, { href: "#import", children: "importez un fichier" }), "."] })),
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const heading = c.getByRole("heading", { level: 3, name: "Aucun projet" });
        await expect(getComputedStyle(heading).fontSize).toBe(getComputedStyle(heading.parentElement).fontSize);
        await expect(c.getByRole("link", { name: "importez un fichier" })).toHaveAttribute("href", "#import");
    },
};
/** `variant="forbidden"` : cadenas par défaut, gardé en `compact` (accès refusé, D-351). */
export const AccesRefuse = {
    args: { variant: "forbidden", title: "Vous n'avez pas accès à cette liste", description: "Demandez l'accès à un administrateur.", icon: undefined },
    render: (args) => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(EmptyState, { ...args }), _jsx(EmptyState, { ...args, size: "compact" })] })),
    play: async ({ canvasElement }) => {
        const icons = canvasElement.querySelectorAll('[data-variant="forbidden"] svg');
        await expect(icons).toHaveLength(2);
        await expect(icons[0].getBoundingClientRect().width).toBe(32);
        await expect(icons[1].getBoundingClientRect().width).toBe(20);
        await expect(within(canvasElement).getAllByRole("heading", { name: "Vous n'avez pas accès à cette liste" })).toHaveLength(2);
    },
};
const QUESTIONS = [
    "Quelle est la durée de garantie des drivers ?",
    "Quel délai pour une suspension en finition sur mesure ?",
    "Peut-on poser l'applique Halo dans une salle de bain ?",
    "Quels documents faut-il joindre à un retour ?",
    "Cinquième question, ignorée",
];
/** Pistes pour commencer : des questions d'exemple sous la phrase, 4 au plus (D-413). */
export const Suggestions = {
    args: {
        title: "Posez une question à vos documents",
        description: "La réponse cite ses sources : un clic ouvre le document à la bonne page.",
        icon: undefined,
    },
    render: (args) => {
        const onPress = fn();
        return _jsx(EmptyState, { ...args, suggestions: QUESTIONS.map((q, i) => ({ id: String(i), label: q, onPress: () => onPress(q) })) });
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const list = c.getByRole("list", { name: "Suggestions" });
        const buttons = within(list).getAllByRole("button");
        await expect(buttons).toHaveLength(4);
        await expect(c.queryByText("Cinquième question, ignorée")).toBeNull();
        // Texte à gauche, sur toute la largeur du bloc.
        await expect(getComputedStyle(buttons[0]).textAlign).toBe("left");
        await userEvent.click(buttons[1]);
        await expect(buttons[1]).toHaveTextContent("Quel délai pour une suspension en finition sur mesure ?");
    },
};
/** Avec une action principale, les pistes passent dessous ; en `compact`, l'écart se resserre. */
export const SuggestionsEtAction = {
    args: { title: "Aucune recherche enregistrée", description: "Lancez une recherche fréquente :", icon: undefined },
    render: (args) => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(EmptyState, { ...args, action: _jsx(Primary, {}), suggestions: [{ id: "a", label: "Factures impayées", onPress: fn() }, { id: "b", label: "Clients sans contact depuis 6 mois", onPress: fn() }] }), _jsx(EmptyState, { ...args, size: "compact", suggestions: [{ id: "a", label: "Factures impayées", onPress: fn() }] })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const action = c.getByRole("button", { name: "Nouveau projet" });
        const first = c.getAllByRole("button", { name: "Factures impayées" })[0];
        await expect(first.getBoundingClientRect().top).toBeGreaterThan(action.getBoundingClientRect().bottom);
    },
};
