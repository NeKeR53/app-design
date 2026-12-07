import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TextInput } from "../TextInput/TextInput";
import { TextArea } from "../TextArea/TextArea";
import { Select } from "../Select/Select";
import { Checkbox, CheckboxGroup } from "../Checkbox/Checkbox";
import { RadioButtonGroup } from "../RadioButtonGroup/RadioButtonGroup";
import { Toggle } from "../Toggle/Toggle";
import { Fieldset } from "../Fieldset/Fieldset";
/** Anatomie commune (Field.spec.md) : tous les champs dans un formulaire au gabarit FormPage (D-022). */
const meta = {
    title: "Composants/Champs/Formulaire",
    parameters: { layout: "padded" },
};
export default meta;
const Section = ({ title, help, children }) => (_jsxs("section", { className: "grid gap-3 border-t border-line py-5 desktop:grid-cols-[200px_minmax(0,1fr)] desktop:gap-6", children: [_jsxs("div", { children: [_jsx("div", { className: "font-semibold", children: title }), _jsx("div", { className: "text-sm text-fg-3", children: help })] }), _jsx("div", { className: "flex min-w-0 flex-col gap-4", children: children })] }));
function Commande() {
    const [state, setState] = useState("Non enregistré");
    return (_jsxs("form", { onSubmit: (e) => {
            e.preventDefault();
            setState("Enregistré");
        }, onInvalid: () => setState("Corrigez les champs signalés"), className: "max-w-[880px] font-sans text-md text-fg", children: [_jsxs(Section, { title: "Client", help: "Nom affich\u00E9 sur les documents.", children: [_jsx(TextInput, { label: "Raison sociale", isRequired: true, width: "lg", description: "Le nom officiel, tel qu'il figure sur le registre." }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(TextInput, { label: "Code client", width: "sm", description: "Format CL-1234.", validate: (v) => (v && !/^CL-\d{4}$/.test(v) ? "Le code suit le format CL-1234." : null) }), _jsx(TextInput, { label: "Identifiant", isReadOnly: true, defaultValue: "7F3A-92C1", width: "md", isRequired: true })] }), _jsx(TextInput, { label: "Adresse e-mail", type: "email", isRequired: true, width: "lg" }), _jsx(Select, { label: "Pays", isRequired: true, width: "md", options: [{ id: "fr", label: "France" }, { id: "be", label: "Belgique" }, { id: "ch", label: "Suisse" }] })] }), _jsxs(Section, { title: "Livraison", help: "O\u00F9 et comment livrer.", children: [_jsxs(Fieldset, { legend: "Adresse de livraison", children: [_jsx(TextInput, { label: "Rue", isRequired: true, width: "lg" }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(TextInput, { label: "Code postal", isRequired: true, width: "xs" }), _jsx(TextInput, { label: "Ville", isRequired: true, width: "md" })] })] }), _jsxs(RadioButtonGroup, { label: "Mode de livraison", isRequired: true, children: [_jsx(RadioButtonGroup.Option, { value: "std", description: "3 \u00E0 5 jours ouvr\u00E9s", children: "Standard" }), _jsx(RadioButtonGroup.Option, { value: "exp", description: "Le lendemain avant 13 h", children: "Express" })] }), _jsxs(CheckboxGroup, { label: "Pr\u00E9venir le client", orientation: "horizontal", description: "Par e-mail.", children: [_jsx(Checkbox, { value: "exp", children: "\u00C0 l'exp\u00E9dition" }), _jsx(Checkbox, { value: "liv", children: "\u00C0 la livraison" })] }), _jsx(TextArea, { label: "Notes", maxLength: 500 }), _jsx(Checkbox, { isRequired: true, children: "Le client a accept\u00E9 les conditions de vente" })] }), _jsx(Section, { title: "R\u00E9glage imm\u00E9diat", help: "S'applique sans attendre l'envoi (D-137).", children: _jsx(Toggle, { description: "Joint la facture \u00E0 chaque e-mail.", children: "Facture en PDF jointe" }) }), _jsxs("div", { className: "sticky bottom-0 flex items-center gap-2 border-t border-line bg-surface py-2.5", children: [_jsx("output", { className: "mr-auto text-sm text-fg-3", children: state }), _jsx("button", { type: "submit", children: "Cr\u00E9er la commande" })] })] }));
}
export const Formulaire = { render: () => _jsx(Commande, {}) };
/** Envoi : chaque champ obligatoire vide montre son erreur, construite à partir du libellé ; le focus va au premier (D-132, D-344). */
export const Envoi = {
    render: () => _jsx(Commande, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Créer la commande" }));
        await waitFor(() => expect(c.getByRole("textbox", { name: "Raison sociale" })).toHaveFocus());
        await expect(c.getByText("Renseignez « Raison sociale ».")).toBeVisible();
        await expect(c.getByText("Choisissez une valeur pour « Pays ».")).toBeVisible();
        await expect(c.getByText("Choisissez une valeur pour « Mode de livraison ».")).toBeVisible();
        await expect(c.getByText("Cochez « Le client a accepté les conditions de vente ».")).toBeVisible();
        await expect(c.getByText("Corrigez les champs signalés")).toBeVisible();
    },
};
