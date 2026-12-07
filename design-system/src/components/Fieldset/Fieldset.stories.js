import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, within } from "storybook/test";
import { Fieldset } from "./Fieldset";
import { TextInput } from "../TextInput/TextInput";
import { Select } from "../Select/Select";
const meta = {
    title: "Composants/Champs/Fieldset",
    component: Fieldset,
    parameters: { layout: "padded" },
};
export default meta;
const Adresse = ({ isDisabled = false, error }) => (_jsxs(Fieldset, { legend: "Adresse de livraison", description: "L'adresse figure sur le bon de livraison.", isDisabled: isDisabled, ...(error ? { error } : {}), children: [_jsx(TextInput, { label: "Rue", isRequired: true, defaultValue: "12 rue des Lilas", width: "lg" }), _jsxs("div", { className: "flex flex-wrap gap-3", children: [_jsx(TextInput, { label: "Code postal", isRequired: true, width: "xs", defaultValue: "69003" }), _jsx(TextInput, { label: "Ville", isRequired: true, width: "md", defaultValue: "Lyon" })] }), _jsx(Select, { label: "Pays", isRequired: true, width: "md", defaultValue: "fr", options: [{ id: "fr", label: "France" }, { id: "be", label: "Belgique" }] })] }));
export const ParDefaut = {
    render: () => _jsx(Adresse, {}),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole("group", { name: "Adresse de livraison" })).toBeVisible();
    },
};
/** Désactivé : tous les champs du groupe le sont. */
export const Desactive = {
    render: () => _jsx(Adresse, { isDisabled: true }),
    play: async ({ canvasElement }) => {
        for (const t of within(canvasElement).getAllByRole("textbox"))
            await expect(t).toBeDisabled();
    },
};
/** L'erreur du groupe est reliée au groupe et annoncée. */
export const ErreurGroupe = {
    render: () => _jsx(Adresse, { error: "Cette adresse est hors de la zone de livraison." }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const g = c.getByRole("group", { name: "Adresse de livraison" });
        await expect(g).toHaveAccessibleDescription("Cette adresse est hors de la zone de livraison.");
        await expect(c.getByRole("alert")).toBeVisible();
    },
};
export const GroupeFacultatif = {
    render: () => (_jsxs(Fieldset, { legend: "Valeurs", isOptional: true, children: [_jsx(TextInput, { label: "Recette" }), _jsx(TextInput, { label: "Production" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getAllByText("(facultatif)")).toHaveLength(1);
    },
};
