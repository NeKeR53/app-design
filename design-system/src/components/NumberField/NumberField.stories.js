import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { NumberField } from "./NumberField";
const meta = {
    title: "Composants/Champs/NumberField",
    component: NumberField,
    parameters: { layout: "padded" },
    args: { label: "Quantité", description: "Nombre de pièces à commander.", isRequired: true, defaultValue: 1250, unit: "pièces" },
};
export default meta;
/** Espaces de groupe du français (espace fine insécable) ramenées à une espace simple, pour comparer. */
const plain = (s) => s.replace(/[  ]/g, " ");
export const ParDefaut = {};
/** Tous les états, côte à côte (D-130, D-131). */
export const Etats = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(NumberField, { label: "Vide" }), _jsx(NumberField, { label: "Rempli", isRequired: true, defaultValue: 1250, unit: "pi\u00E8ces", description: "Stock disponible : 4 000." }), _jsx(NumberField, { label: "En erreur", isRequired: true, defaultValue: 12, error: "Le lot minimum est de 50 pi\u00E8ces." }), _jsx(NumberField, { label: "Lecture seule", isRequired: true, isReadOnly: true, defaultValue: 1250, unit: "pi\u00E8ces" }), _jsx(NumberField, { label: "D\u00E9sactiv\u00E9", isDisabled: true, defaultValue: 3 })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        // Lecture seule : pas de flèches, cadenas (D-131).
        await expect(c.getAllByRole("button", { name: /^Augmenter/ })).toHaveLength(4);
        await expect(c.getByRole("textbox", { name: /Lecture seule/ })).toHaveAttribute("readonly");
    },
};
/** Format de la langue, unité dans le champ et lue avec la valeur ; chiffres alignés à droite (D-356). */
export const Formats = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(NumberField, { label: "Quantit\u00E9", defaultValue: 1250, unit: "pi\u00E8ces" }), _jsx(NumberField, { label: "Prix unitaire", defaultValue: 12.5, formatOptions: { style: "currency", currency: "EUR" }, step: 0.5 }), _jsx(NumberField, { label: "Remise", defaultValue: 0.15, formatOptions: { style: "percent" }, minValue: 0, maxValue: 1 }), _jsx(NumberField, { label: "Poids", defaultValue: 2.4, formatOptions: { style: "unit", unit: "kilogram", maximumFractionDigits: 1 }, step: 0.1 })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const qty = c.getByRole("textbox", { name: /Quantité/ });
        await expect(plain(qty.value)).toBe("1 250");
        await expect(qty).toHaveAccessibleName(/pièces/);
        await expect(getComputedStyle(qty).textAlign).toBe("right");
        await expect(plain(c.getByRole("textbox", { name: /Prix unitaire/ }).value)).toBe("12,50 €");
        await expect(plain(c.getByRole("textbox", { name: /Remise/ }).value)).toBe("15 %");
        await expect(plain(c.getByRole("textbox", { name: /Poids/ }).value)).toBe("2,4 kg");
    },
};
function Controlled() {
    const [v, setV] = useState(10);
    return (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(NumberField, { label: "Quantit\u00E9", isRequired: true, value: v, onChange: setV, minValue: 0, maxValue: 100 }), _jsx("output", { "data-testid": "v", children: v ?? "—" }), _jsx("button", { type: "button", children: "Apr\u00E8s" })] }));
}
/** Clavier : ↑ ↓ un pas, Maj dix pas, Page haut / bas dix pas, Origine / Fin minimum / maximum (D-356). */
export const Clavier = {
    render: () => _jsx(Controlled, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /Quantité/ });
        const v = c.getByTestId("v");
        await userEvent.click(input);
        await userEvent.keyboard("{ArrowUp}");
        await waitFor(() => expect(v).toHaveTextContent("11"));
        await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}");
        await waitFor(() => expect(v).toHaveTextContent("21"));
        await userEvent.keyboard("{PageDown}");
        await waitFor(() => expect(v).toHaveTextContent("11"));
        await userEvent.keyboard("{PageUp}{PageUp}");
        await waitFor(() => expect(v).toHaveTextContent("31"));
        await userEvent.keyboard("{End}");
        await waitFor(() => expect(v).toHaveTextContent("100"));
        // Au maximum, un pas de plus ne dépasse pas.
        await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}{ArrowUp}");
        await waitFor(() => expect(v).toHaveTextContent("100"));
        await userEvent.keyboard("{Home}");
        await waitFor(() => expect(v).toHaveTextContent("0"));
        await userEvent.keyboard("{ArrowDown}{PageDown}");
        await waitFor(() => expect(v).toHaveTextContent("0"));
        await expect(input).toHaveValue("0");
    },
};
/** Flèches empilées à droite, hors de l'ordre de tabulation (D-356). */
export const Fleches = {
    render: () => _jsx(Controlled, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const up = c.getByRole("button", { name: /^Augmenter/ });
        const down = c.getByRole("button", { name: /^Diminuer/ });
        await expect(up).toHaveAttribute("tabindex", "-1");
        await expect(down).toHaveAttribute("tabindex", "-1");
        await userEvent.click(up);
        await userEvent.click(up);
        await waitFor(() => expect(c.getByTestId("v")).toHaveTextContent("12"));
        await userEvent.click(down);
        await waitFor(() => expect(c.getByTestId("v")).toHaveTextContent("11"));
        // Tab passe du champ au bouton suivant de la page, sans s'arrêter sur les flèches.
        await userEvent.click(c.getByRole("textbox", { name: /Quantité/ }));
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "Après" })).toHaveFocus();
    },
};
/** Molette désactivée : faire défiler la page ne change pas la valeur (D-356). */
export const Molette = {
    render: () => _jsx(Controlled, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /Quantité/ });
        await userEvent.click(input);
        fireEvent.wheel(input, { deltaY: -100 });
        fireEvent.wheel(input, { deltaY: -100 });
        await expect(c.getByTestId("v")).toHaveTextContent("10");
    },
};
/** Minimum et maximum vérifiés en quittant le champ, avec le message de Field ; la saisie est gardée (D-356, D-132). */
export const Bornes = {
    render: () => _jsx(Controlled, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /Quantité/ });
        await userEvent.clear(input);
        await userEvent.type(input, "500");
        // Pas de message pendant la frappe.
        await expect(c.queryByText(/Saisissez une valeur/)).toBeNull();
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Saisissez une valeur de 0 à 100.")).toBeVisible());
        await expect(input).toHaveAttribute("aria-invalid", "true");
        await expect(input).toHaveValue("500");
        // Une flèche ramène dans les bornes et efface le message.
        await userEvent.click(input);
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() => expect(c.getByTestId("v")).toHaveTextContent("100"));
        await userEvent.tab();
        await waitFor(() => expect(c.queryByText("Saisissez une valeur de 0 à 100.")).toBeNull());
    },
};
/** Saisie libre, relue en quittant le champ dans le format de la langue (D-356). */
export const Saisie = {
    render: () => _jsx(Controlled, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /Quantité/ });
        await userEvent.clear(input);
        await userEvent.type(input, "42");
        await userEvent.tab();
        await waitFor(() => expect(c.getByTestId("v")).toHaveTextContent("42"));
        await userEvent.clear(input);
        await userEvent.tab();
        await waitFor(() => expect(c.getByText("Renseignez « Quantité ».")).toBeVisible());
    },
};
/** Lecture seule : la valeur ne change pas, ni au clavier ni à la molette (D-131). */
export const LectureSeule = {
    args: { isReadOnly: true },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /Quantité/ });
        await expect(c.queryByRole("button")).toBeNull();
        await userEvent.click(input);
        await userEvent.keyboard("{ArrowUp}{Shift>}{ArrowUp}{/Shift}{PageUp}");
        await expect(plain(input.value)).toBe("1 250");
    },
};
/** Rang d'une carte : l'app garde un brouillon et n'enregistre qu'à Entrée ou à la sortie du champ ; le texte est sélectionné à l'entrée (D-480). */
function Brouillon() {
    const ref = useRef(null);
    const [draft, setDraft] = useState(3);
    const [saved, setSaved] = useState(3);
    const [saves, setSaves] = useState(0);
    const save = () => {
        setSaved(draft);
        setSaves((n) => n + 1);
    };
    return (_jsxs("div", { className: "flex flex-col items-start gap-2", children: [_jsx(NumberField, { label: "Rang", id: "rang", inputRef: ref, autoFocus: true, value: draft, onChange: setDraft, onFocus: () => ref.current?.select(), onBlur: save, onKeyDown: (event) => {
                    if (event.key === "Enter")
                        save();
                    else
                        event.continuePropagation();
                } }), _jsx("output", { "data-testid": "saved", children: saved ?? "—" }), _jsx("output", { "data-testid": "saves", children: saves }), _jsx("button", { type: "button", children: "Apr\u00E8s" })] }));
}
/** Pilotage par l'app : `id`, `inputRef`, `autoFocus`, `onFocus`, `onBlur` et `onKeyDown` ; les pas des flèches restent un brouillon (D-480). */
export const PiloteParLApp = {
    render: () => _jsx(Brouillon, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const input = c.getByRole("textbox", { name: /^Rang/ });
        const saved = c.getByTestId("saved");
        const saves = c.getByTestId("saves");
        await expect(input).toHaveAttribute("id", "rang");
        // autoFocus, et le texte est sélectionné à l'entrée (onFocus + inputRef).
        await waitFor(() => expect(input).toHaveFocus());
        await waitFor(() => expect([input.selectionStart, input.selectionEnd]).toEqual([0, 1]));
        // Les flèches changent le brouillon (onChange), pas la valeur enregistrée.
        await userEvent.keyboard("{ArrowUp}{ArrowUp}");
        await waitFor(() => expect(input).toHaveValue("5"));
        await expect(saved).toHaveTextContent("3");
        await expect(saves).toHaveTextContent("0");
        // Entrée enregistre la valeur affichée.
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(saved).toHaveTextContent("5"));
        await expect(saves).toHaveTextContent("1");
        // Une saisie tapée est relue avant onBlur : l'app enregistre la nouvelle valeur, pas l'ancienne.
        await userEvent.keyboard("{Control>}a{/Control}8");
        await userEvent.tab();
        await waitFor(() => expect(saved).toHaveTextContent("8"));
        await expect(saves).toHaveTextContent("2");
        await expect(input).not.toHaveFocus();
    },
};
