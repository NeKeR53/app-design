import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "react-aria-components/Button";
import { Tooltip } from "./Tooltip";
import { cx, focusRing } from "../../lib/cx";
const meta = {
    title: "Composants/Tooltip",
    component: Tooltip,
    parameters: { layout: "padded" },
};
export default meta;
const Target = ({ label }) => (_jsx(Button, { className: cx("rounded-md border border-line px-3 py-1 text-md text-fg", focusRing), children: label }));
const body = () => within(document.body);
export const ParDefaut = {
    render: () => (_jsx(Tooltip, { content: "Rechercher", shortcut: "Mod+K", children: _jsx(Target, { label: "Survolez-moi" }) })),
};
/** Au survol, elle attend 500 ms (D-031). Placé en premier : une bulle restée ouverte
 * dans une story précédente garderait React Aria en mode « passage immédiat ». */
export const Delai = {
    render: ParDefaut.render,
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button");
        // React Aria n'ouvre au survol qu'après une interaction à la souris : un clic hors du bouton.
        await userEvent.pointer({ keys: "[MouseLeft]", target: document.body, coords: { clientX: 2, clientY: 2 } });
        await new Promise((r) => setTimeout(r, 800));
        await expect(body().queryByRole("tooltip")).toBeNull();
        const start = performance.now();
        await userEvent.hover(button);
        await waitFor(() => expect(body().getByRole("tooltip")).toBeVisible(), { timeout: 1500 });
        await expect(performance.now() - start).toBeGreaterThanOrEqual(400);
    },
};
/** Au focus clavier, l'info-bulle s'affiche tout de suite (D-031). */
export const FocusClavier = {
    render: ParDefaut.render,
    play: async () => {
        await userEvent.tab();
        await waitFor(() => expect(body().getByRole("tooltip")).toBeVisible(), { timeout: 300 });
        await expect(body().getByRole("tooltip")).toHaveTextContent("Rechercher");
    },
};
export const Fermeture = {
    render: ParDefaut.render,
    play: async () => {
        await userEvent.tab();
        await waitFor(() => expect(body().getByRole("tooltip")).toBeVisible());
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("tooltip")).toBeNull());
    },
};
/** Près d'un bord, la bulle change de côté et n'est jamais coupée (layout-rules). */
export const JamaisCoupee = {
    render: () => (_jsx("div", { className: "fixed right-1 bottom-1", children: _jsx(Tooltip, { content: "Une info-bulle assez longue pour toucher le bord de la fen\u00EAtre", children: _jsx(Target, { label: "Bord" }) }) })),
    play: async () => {
        await userEvent.tab();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await waitFor(() => {
            const r = tip.getBoundingClientRect();
            expect(r.right).toBeLessThanOrEqual(window.innerWidth);
            expect(r.bottom).toBeLessThanOrEqual(window.innerHeight);
            expect(r.left).toBeGreaterThanOrEqual(0);
        });
    },
};
/** Fenêtre de l'app en <dialog> natif, ouverte par showModal() : elle passe dans la couche du dessus. */
function DialogNatif() {
    const ref = useRef(null);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { onPress: () => ref.current?.showModal(), className: cx("rounded-md border border-line px-3 py-1 text-md text-fg", focusRing), children: "Ouvrir le dialog" }), _jsx("dialog", { ref: ref, "aria-label": "Secrets du composant", className: "m-auto rounded-lg border border-line bg-surface p-4 text-fg backdrop:bg-black/30", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Button, { onPress: () => ref.current?.close(), className: cx("rounded-md border border-line px-3 py-1 text-md text-fg", focusRing), children: "Fermer" }), _jsx(Tooltip, { content: "Copier la valeur", shortcut: "Mod+C", children: _jsx(Target, { label: "Copier" }) })] }) })] }));
}
/** Déclencheur dans un <dialog> modal : la bulle va dans ce dialog et s'affiche au-dessus de lui (D-486). */
export const DansUnDialogNatif = {
    render: () => _jsx(DialogNatif, {}),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Ouvrir le dialog" }));
        const dialog = canvasElement.querySelector("dialog");
        await waitFor(() => expect(dialog.matches(":modal")).toBe(true));
        // Showmodal donne le focus à « Fermer » ; Tab passe sur « Copier », la bulle s'ouvre.
        await userEvent.tab();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await expect(tip).toHaveTextContent("Copier la valeur");
        // La bulle est dans le dialog, et c'est elle qui est visible à son emplacement (rien ne la recouvre).
        await expect(dialog.contains(tip)).toBe(true);
        await waitFor(() => {
            const r = tip.getBoundingClientRect();
            const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            expect(tip.contains(top)).toBe(true);
        });
        dialog.close();
    },
};
