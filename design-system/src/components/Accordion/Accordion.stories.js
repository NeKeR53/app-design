import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Accordion } from "./Accordion";
import { Drawer, PropertyRow } from "../../patterns/Drawer/Drawer";
const meta = {
    title: "Composants/Accordion",
    component: Accordion,
    parameters: { layout: "padded" },
    args: { title: "Options avancées", children: _jsx("p", { className: "m-0 text-fg-2", children: "D\u00E9lai d'expiration, nombre d'essais, journal d\u00E9taill\u00E9." }) },
};
export default meta;
/** Replié par défaut ; clic, Entrée ou Espace ; contenu créé à l'ouverture (D-320). */
export const Repli = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const title = c.getByRole("button", { name: "Options avancées" });
        await expect(title).toHaveAttribute("aria-expanded", "false");
        await expect(c.queryByText(/Délai d'expiration/)).toBeNull();
        await userEvent.click(title);
        await expect(title).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByRole("group", { name: "Options avancées" })).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(c.queryByText(/Délai d'expiration/)).toBeNull();
        await userEvent.keyboard(" ");
        await expect(c.getByText(/Délai d'expiration/)).toBeVisible();
    },
};
/** Déplié au premier affichage. */
export const Deplie = { args: { defaultExpanded: true } };
/** Avec `id`, l'état est mémorisé : un second bloc au même `id` le reprend. */
export const Memorise = {
    render: (args) => {
        const [n, setN] = useState(0);
        return (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsx(Accordion, { ...args, id: "story-memorise" }, n), _jsx("button", { type: "button", onClick: () => setN(n + 1), children: "R\u00E9afficher" })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        localStorage.removeItem("storybook:disclosure");
        await userEvent.click(c.getByRole("button", { name: "Réafficher" }));
        await userEvent.click(c.getByRole("button", { name: "Options avancées" }));
        await userEvent.click(c.getByRole("button", { name: "Réafficher" }));
        await expect(c.getByRole("button", { name: "Options avancées" })).toHaveAttribute("aria-expanded", "true");
        localStorage.removeItem("storybook:disclosure");
    },
};
/** Ouverture pilotée par l'app. */
export const Pilote = {
    render: (args) => {
        const [open, setOpen] = useState(true);
        const spy = fn();
        return _jsx(Accordion, { ...args, isExpanded: open, onExpandedChange: (v) => { spy(v); setOpen(v); } });
    },
};
/** Dans une section du panneau de détail : même titre que la section (D-321). */
export const DansLePanneau = {
    render: () => (_jsx("div", { className: "w-[300px] border border-line", children: _jsx(Drawer, { children: _jsxs(Drawer.Section, { id: "story-props", title: "Propri\u00E9t\u00E9s", children: [_jsx(PropertyRow, { label: "Responsable", value: "Camille Martin" }), _jsx(PropertyRow, { label: "\u00C9ch\u00E9ance", value: "15 mars" }), _jsx(Accordion, { title: "Blocs repli\u00E9s", children: _jsxs("dl", { className: "m-0", children: [_jsx(PropertyRow, { label: "Identifiant", value: "PRJ-0142" }), _jsx(PropertyRow, { label: "Cr\u00E9\u00E9 le", value: "3 janvier" })] }) })] }) }) })),
};
