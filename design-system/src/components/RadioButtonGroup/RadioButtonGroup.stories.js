import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { RadioButtonGroup } from "./RadioButtonGroup";
const meta = {
    title: "Composants/Champs/RadioButtonGroup",
    component: RadioButtonGroup,
    parameters: { layout: "padded" },
};
export default meta;
const options = (_jsxs(_Fragment, { children: [_jsx(RadioButtonGroup.Option, { value: "std", description: "3 \u00E0 5 jours ouvr\u00E9s", children: "Standard" }), _jsx(RadioButtonGroup.Option, { value: "exp", description: "Le lendemain avant 13 h", children: "Express" }), _jsx(RadioButtonGroup.Option, { value: "mag", description: "Indisponible pour cette adresse", isDisabled: true, children: "Retrait en magasin" })] }));
export const ParDefaut = {
    render: () => (_jsx(RadioButtonGroup, { label: "Mode de livraison", isRequired: true, description: "Le d\u00E9lai court \u00E0 partir de la validation.", children: options })),
};
export const Etats = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-6", children: [_jsx(RadioButtonGroup, { label: "Choisi", isRequired: true, defaultValue: "exp", children: options }), _jsx(RadioButtonGroup, { label: "En erreur", isRequired: true, error: "Choisissez un mode de livraison.", children: options }), _jsx(RadioButtonGroup, { label: "D\u00E9sactiv\u00E9", isDisabled: true, defaultValue: "std", children: options })] })),
};
/** Horizontal : 2 ou 3 options courtes (D-138). */
export const Horizontal = {
    render: () => (_jsxs(RadioButtonGroup, { label: "Format", isRequired: true, orientation: "horizontal", defaultValue: "pdf", children: [_jsx(RadioButtonGroup.Option, { value: "pdf", children: "PDF" }), _jsx(RadioButtonGroup.Option, { value: "csv", children: "CSV" }), _jsx(RadioButtonGroup.Option, { value: "xlsx", children: "Excel" })] })),
};
/** Un arrêt de tabulation ; les flèches choisissent ; une option désactivée est sautée. */
export const Clavier = {
    render: () => _jsx(RadioButtonGroup, { label: "Mode de livraison", isRequired: true, children: options }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("radiogroup", { name: "Mode de livraison" })).toBeVisible();
        await userEvent.tab();
        await expect(c.getByRole("radio", { name: /Standard/ })).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(c.getByRole("radio", { name: /Express/ })).toBeChecked();
        await userEvent.keyboard("{ArrowDown}");
        await expect(c.getByRole("radio", { name: /Standard/ })).toBeChecked();
    },
};
/** Obligatoire sans choix : erreur à l'envoi (D-132). */
export const Verification = {
    render: () => (_jsxs("form", { onSubmit: (e) => e.preventDefault(), className: "flex flex-col gap-3", children: [_jsx(RadioButtonGroup, { label: "Mode de livraison", isRequired: true, name: "mode", children: options }), _jsx("button", { type: "submit", className: "w-fit", children: "Valider" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Valider" }));
        await waitFor(() => expect(c.getByText("Choisissez une valeur pour « Mode de livraison ».")).toBeVisible());
    },
};
/** Lecture seule (D-342) : ronds gris, point en `--fg-2`, cadenas après le libellé ; focusable, rien ne change. */
export const LectureSeule = {
    render: () => (_jsx(RadioButtonGroup, { label: "Mode de livraison", isReadOnly: true, defaultValue: "exp", children: options })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("radiogroup")).toHaveAttribute("aria-readonly", "true");
        await userEvent.click(c.getByText("Standard"));
        await expect(c.getByRole("radio", { name: /Express/ })).toBeChecked();
        await expect(c.getByRole("radio", { name: /Standard/ })).not.toBeChecked();
        document.activeElement?.blur();
        await userEvent.tab();
        await expect(c.getByRole("radio", { name: /Express/ })).toHaveFocus();
        await expect(canvasElement.querySelectorAll('[title="Lecture seule"]')).toHaveLength(1);
        const dot = c.getByText("Express").closest("label")?.querySelector(".size-1\\.5");
        await expect(dot).toHaveClass("bg-fg-2");
    },
};
