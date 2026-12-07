import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Checkbox, CheckboxGroup } from "./Checkbox";
const meta = {
    title: "Composants/Champs/Checkbox",
    component: Checkbox,
    parameters: { layout: "padded" },
    args: { children: "Recevoir une copie par e-mail" },
};
export default meta;
export const ParDefaut = {
    play: async ({ canvasElement }) => {
        const box = within(canvasElement).getByRole("checkbox");
        await userEvent.click(within(canvasElement).getByText("Recevoir une copie par e-mail"));
        await expect(box).toBeChecked();
        await userEvent.keyboard(" ");
        await expect(box).not.toBeChecked();
    },
};
/** Tous les états (D-135). */
export const Etats = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-1", children: [_jsx(Checkbox, { children: "Non coch\u00E9e" }), _jsx(Checkbox, { defaultSelected: true, children: "Coch\u00E9e" }), _jsx(Checkbox, { isIndeterminate: true, children: "Mixte" }), _jsx(Checkbox, { description: "Une ligne d'explication sous le libell\u00E9.", children: "Avec description" }), _jsx(Checkbox, { error: "Cochez cette case pour continuer.", children: "En erreur" }), _jsx(Checkbox, { isDisabled: true, defaultSelected: true, children: "D\u00E9sactiv\u00E9e" })] })),
};
const KIDS = ["exp", "liv", "ret"];
function Parent() {
    const [v, setV] = useState(["exp"]);
    const all = v.length === KIDS.length;
    return (_jsxs("div", { className: "flex flex-col gap-1", children: [_jsx(Checkbox, { isSelected: all, isIndeterminate: v.length > 0 && !all, onChange: (on) => setV(on ? KIDS : []), children: "Tous les avis" }), _jsx("div", { className: "pl-6", children: _jsxs(CheckboxGroup, { label: "Avis envoy\u00E9s", hideLabel: true, value: v, onChange: setV, description: "Par e-mail.", children: [_jsx(Checkbox, { value: "exp", children: "\u00C0 l'exp\u00E9dition" }), _jsx(Checkbox, { value: "liv", children: "\u00C0 la livraison" }), _jsx(Checkbox, { value: "ret", children: "En cas de retard" })] }) })] }));
}
/** Case parente : l'app calcule l'état mixte ; un clic sur une case mixte coche tout. */
export const Mixte = {
    render: () => _jsx(Parent, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const parent = c.getByRole("checkbox", { name: "Tous les avis" });
        await expect(parent).toBePartiallyChecked();
        await userEvent.click(parent);
        for (const n of ["À l'expédition", "À la livraison", "En cas de retard"])
            await expect(c.getByRole("checkbox", { name: n })).toBeChecked();
    },
};
/** Groupe : valeur envoyée avec le formulaire ; obligatoire = au moins une case (D-132, D-137). */
export const Groupe = {
    render: () => {
        const [sent, setSent] = useState("");
        return (_jsxs("form", { onSubmit: (e) => {
                e.preventDefault();
                setSent(new FormData(e.currentTarget).getAll("jours").join(","));
            }, className: "flex flex-col gap-3", children: [_jsxs(CheckboxGroup, { label: "Jours de livraison", name: "jours", isRequired: true, orientation: "horizontal", children: [_jsx(Checkbox, { value: "lun", children: "Lundi" }), _jsx(Checkbox, { value: "mer", children: "Mercredi" }), _jsx(Checkbox, { value: "ven", children: "Vendredi" })] }), _jsx("button", { type: "submit", className: "w-fit", children: "Valider" }), _jsx("output", { "data-testid": "sent", children: sent })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("group", { name: "Jours de livraison" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Valider" }));
        await waitFor(() => expect(c.getByText("Choisissez une valeur pour « Jours de livraison ».")).toBeVisible());
        await userEvent.click(c.getByText("Mercredi"));
        await userEvent.click(c.getByRole("button", { name: "Valider" }));
        await waitFor(() => expect(c.getByTestId("sent")).toHaveTextContent("mer"));
    },
};
/** Case seule obligatoire : erreur à l'envoi (D-132). */
export const Verification = {
    render: () => (_jsxs("form", { onSubmit: (e) => e.preventDefault(), className: "flex flex-col gap-3", children: [_jsx(Checkbox, { isRequired: true, children: "Le client a accept\u00E9 les conditions de vente" }), _jsx("button", { type: "submit", className: "w-fit", children: "Valider" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Valider" }));
        await waitFor(() => expect(c.getByText("Cochez « Le client a accepté les conditions de vente ».")).toBeVisible());
        await expect(c.getByRole("checkbox")).toHaveFocus();
    },
};
/** Lecture seule (D-342) : case grise, coche en `--fg-2`, cadenas ; focusable, un clic ne change rien. */
export const LectureSeule = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(Checkbox, { isReadOnly: true, defaultSelected: true, children: "Factur\u00E9" }), _jsxs(CheckboxGroup, { label: "Suivi", isReadOnly: true, defaultValue: ["mail"], children: [_jsx(Checkbox, { value: "mail", children: "Par e-mail" }), _jsx(Checkbox, { value: "sms", children: "Par SMS" })] })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const billed = c.getByRole("checkbox", { name: "Facturé" });
        await expect(billed).toHaveAttribute("aria-readonly", "true");
        await userEvent.click(c.getByText("Facturé"));
        await expect(billed).toBeChecked();
        await userEvent.click(c.getByText("Par SMS"));
        await expect(c.getByRole("checkbox", { name: "Par SMS" })).not.toBeChecked();
        // Focusable au clavier ; Espace ne change rien.
        document.activeElement?.blur();
        await userEvent.tab();
        await expect(billed).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect(billed).toBeChecked();
        // Cadenas : après le libellé de la case seule, après le libellé du groupe (pas sur chaque case).
        await expect(canvasElement.querySelectorAll('[title="Lecture seule"]')).toHaveLength(2);
        const box = c.getByText("Facturé").closest("label")?.querySelector(".size-4");
        await expect(box).toHaveClass("bg-surface-side", "text-fg-2");
    },
};
const jours = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
/** Grille (D-543) : deux colonnes quand la place le permet, une seule en dessous de 18 rem. */
export const GroupeEnGrille = {
    render: () => (_jsx("div", { className: "flex flex-col gap-6", children: [360, 220].map((width) => (_jsx("div", { style: { width }, "data-testid": `w${width}`, children: _jsx(CheckboxGroup, { label: "Jours travaill\u00E9s", isRequired: true, orientation: "grid", defaultValue: ["1", "2", "3", "4", "5"], children: jours.map((jour, i) => (_jsx(Checkbox, { value: String(i + 1), children: jour }, jour))) }) }, width))) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const top = (id, name) => within(c.getByTestId(id)).getByText(name).getBoundingClientRect().top;
        await expect(top("w360", "Mardi")).toBe(top("w360", "Lundi"));
        await expect(top("w220", "Mardi")).toBeGreaterThan(top("w220", "Lundi"));
    },
};
