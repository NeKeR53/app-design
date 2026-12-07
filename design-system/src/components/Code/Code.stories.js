import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, userEvent, within } from "storybook/test";
import { Code } from "./Code";
const meta = {
    title: "Composants/Code",
    component: Code,
    parameters: { layout: "padded" },
};
export default meta;
/** En ligne : chasse fixe, fond `--field`, rayon 4 px (D-168). */
export const EnLigne = {
    render: () => (_jsxs("p", { className: "text-md text-fg", children: ["Identifiant du projet : ", _jsx(Code, { children: "prj_4821" }), "."] })),
    play: async ({ canvasElement }) => {
        const code = canvasElement.querySelector("code");
        await expect(getComputedStyle(code).borderRadius).toBe("4px");
        await expect(getComputedStyle(code).fontFamily).toMatch(/mono|Menlo|Consolas|SF Mono/i);
    },
};
/** Bloc : défile à l'horizontale, joignable au clavier, nommé. */
export const Bloc = {
    render: () => (_jsx("div", { className: "w-72", children: _jsx(Code, { block: true, children: "npm run build -- --mode production --out-dir dist/production\ngit push origin main" }) })),
    play: async ({ canvasElement }) => {
        const region = within(canvasElement).getByRole("region", { name: "Extrait de code" });
        await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
        await userEvent.tab();
        await expect(region).toHaveFocus();
    },
};
/** Retour à la ligne (D-520) : une valeur longue sans espace passe à la ligne au lieu de déborder. */
export const RetourALaLigne = {
    render: () => (_jsx("div", { className: "w-[200px]", children: _jsx(Code, { wrap: true, children: "projets/atlas/production/base-de-donnees/MOT_DE_PASSE_ADMINISTRATEUR_PRINCIPAL" }) })),
    play: async ({ canvasElement }) => {
        const code = canvasElement.querySelector("code");
        await expect(code.getBoundingClientRect().width).toBeLessThanOrEqual(200);
        await expect(code.getClientRects().length).toBeGreaterThan(1);
    },
};
/** Sans fond (D-556) : la chasse fixe seule, sur le fond et dans la couleur de ce qui l'entoure. */
export const SansFond = {
    render: () => (_jsxs("p", { className: "bg-selected p-2 text-md text-accent-text", children: ["Branche : ", _jsx(Code, { bare: true, children: "develop" })] })),
    play: async ({ canvasElement }) => {
        const code = canvasElement.querySelector("code");
        const p = code.parentElement;
        await expect(getComputedStyle(code).backgroundColor).toBe("rgba(0, 0, 0, 0)");
        await expect(getComputedStyle(code).color).toBe(getComputedStyle(p).color);
        await expect(getComputedStyle(code).paddingLeft).toBe("0px");
        await expect(getComputedStyle(code).fontFamily).toMatch(/mono|Menlo|Consolas|SF Mono/i);
    },
};
