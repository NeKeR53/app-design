import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ProgressIndicator } from "./ProgressIndicator";
import { Button } from "../Button/Button";
const steps = [
    { id: "compte", title: "Compte", description: "Nom et adresse" },
    { id: "connexion", title: "Connexion", description: "Serveur et clé" },
    { id: "import", title: "Import", description: "Données de départ" },
    { id: "verification", title: "Vérification", description: "Résumé" },
];
const meta = {
    title: "Composants/ProgressIndicator",
    component: ProgressIndicator,
    parameters: { layout: "padded" },
    args: { label: "Étapes de l'installation", steps, current: "connexion" },
};
export default meta;
/** Pastilles reliées par un trait ; états déduits de l'étape en cours (D-325). */
export const ParDefaut = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const list = c.getByRole("list", { name: "Étapes de l'installation" });
        const items = within(list).getAllByRole("listitem");
        await expect(items).toHaveLength(4);
        await expect(items[1]).toHaveAttribute("aria-current", "step");
        await expect(items[0]).toHaveTextContent("Compte (fait)");
        // Sans onSelect : un simple repère, aucun bouton.
        await expect(c.queryByRole("button")).toBeNull();
    },
};
/** Étape en erreur : pastille rouge et « ! » (D-325). */
export const Erreur = {
    args: { current: "import", steps: steps.map((s) => (s.id === "connexion" ? { ...s, status: "error", description: "Connexion refusée" } : s)) },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getAllByRole("listitem")[1]).toHaveTextContent("Connexion (erreur)");
    },
};
/** Retour en arrière : faites et en erreur cliquables ; à faire jamais (D-326). */
export const RetourArriere = {
    args: { onSelect: fn(), current: "import" },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const buttons = c.getAllByRole("button");
        await expect(buttons).toHaveLength(2);
        await userEvent.click(c.getByRole("button", { name: /Connexion/ }));
        await expect(args.onSelect).toHaveBeenCalledWith("connexion");
        await userEvent.tab({ shift: true });
        await expect(c.getByRole("button", { name: /Compte/ })).toHaveFocus();
    },
};
/**
 * Erreur sur l'étape en cours et après elle (FormPage en étapes, D-364) : l'étape en cours garde
 * `aria-current` et n'est pas un bouton ; une étape après elle n'est jamais un bouton (D-326).
 */
export const ErreurEnCours = {
    args: {
        onSelect: fn(),
        current: "connexion",
        steps: steps.map((s) => (s.id === "connexion" || s.id === "verification" ? { ...s, status: "error" } : s)),
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const items = c.getAllByRole("listitem");
        await expect(items[1]).toHaveAttribute("aria-current", "step");
        await expect(items[1]).toHaveTextContent("Connexion (erreur)");
        await expect(items[3]).toHaveTextContent("Vérification (erreur)");
        await expect(c.getAllByRole("button")).toHaveLength(1);
        await expect(c.getByRole("button", { name: /^Compte \(fait\)/ })).toBeInTheDocument();
    },
};
/** Vertical : pour une liste de configuration sur le côté. */
export const Vertical = { args: { orientation: "vertical" }, render: (args) => _jsx("div", { className: "w-64", children: _jsx(ProgressIndicator, { ...args }) }) };
/** Largeur étroite : sans aide sous 560 px ; seul le titre de l'étape en cours sous 380 px (D-326). */
export const Etroit = {
    render: (args) => (_jsxs("div", { className: "flex flex-col gap-6", children: [_jsx("div", { className: "w-[480px]", children: _jsx(ProgressIndicator, { ...args }) }), _jsx("div", { className: "w-[340px]", children: _jsx(ProgressIndicator, { ...args, label: "\u00C9tapes (\u00E9troit)" }) })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getAllByText("Serveur et clé")[0]).not.toBeVisible();
        const narrow = c.getByRole("list", { name: "Étapes (étroit)" });
        // Titre masqué à l'œil (1 px, rogné) mais toujours lu : « Compte (fait) » (ProgressIndicator.spec.md).
        const hidden = within(narrow).getByText("Compte", { exact: false });
        await expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
        await expect(within(narrow).getAllByRole("listitem")[0]).toHaveTextContent("Compte (fait)");
        await expect(within(narrow).getByText("Connexion")).toBeVisible();
    },
};
/** Étroit et cliquable : chaque bouton garde son nom accessible (« Compte (fait) »). */
export const EtroitCliquable = {
    args: { onSelect: fn(), current: "import" },
    render: (args) => _jsx("div", { className: "w-[340px]", children: _jsx(ProgressIndicator, { ...args }) }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: "Compte (fait)" })).toBeInTheDocument();
        await expect(c.getByRole("button", { name: "Connexion (fait)" })).toBeInTheDocument();
    },
};
/** Dans un assistant : les boutons du parcours avancent, la liste ramène en arrière. */
export const DansUnAssistant = {
    render: (args) => {
        const [at, setAt] = useState(1);
        return (_jsxs("div", { className: "flex max-w-[640px] flex-col gap-4", children: [_jsx(ProgressIndicator, { ...args, current: steps[at].id, onSelect: (id) => setAt(steps.findIndex((s) => s.id === id)) }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx(Button, { onPress: () => setAt(Math.max(0, at - 1)), children: "Pr\u00E9c\u00E9dent" }), _jsx(Button, { variant: "primary", onPress: () => setAt(Math.min(steps.length - 1, at + 1)), children: "Suivant" })] })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Suivant" }));
        await expect(c.getAllByRole("listitem")[2]).toHaveAttribute("aria-current", "step");
        await userEvent.click(c.getByRole("button", { name: /Compte/ }));
        await expect(c.getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");
    },
};
/** Retour au clavier : le focus reste sur l'étape, devenue l'étape en cours (pas sur `body`). */
export const RetourClavierGardeLeFocus = {
    render: (args) => {
        const [cur, setCur] = useState("import");
        return _jsx(ProgressIndicator, { ...args, current: cur, onSelect: setCur });
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        c.getByRole("button", { name: /Connexion/ }).focus();
        await userEvent.keyboard("{Enter}");
        const item = c.getAllByRole("listitem")[1];
        await expect(item).toHaveAttribute("aria-current", "step");
        await waitFor(() => expect(item.firstElementChild).toHaveFocus());
        // Tab repart de là : l'étape faite avant elle reste atteignable en arrière.
        await userEvent.tab({ shift: true });
        await expect(c.getByRole("button", { name: /Compte/ })).toHaveFocus();
    },
};
