import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, within } from "storybook/test";
import { Spinner } from "./Spinner";
const meta = {
    title: "Composants/Spinner",
    component: Spinner,
    parameters: { layout: "padded" },
};
export default meta;
const ring = (root) => root.querySelector("[data-spinner]");
/** Nommée par défaut : `role="status"`, texte caché « Chargement… » (i18n). */
export const ParDefaut = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const status = c.getByRole("status");
        await expect(status).toHaveTextContent("Chargement…");
        await expect(ring(canvasElement)).toHaveAttribute("aria-hidden", "true");
        await expect(ring(canvasElement).offsetWidth).toBe(14);
    },
};
/** `label` : dit ce qui charge. */
export const Nommee = {
    args: { label: "Chargement des commandes" },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole("status")).toHaveTextContent("Chargement des commandes");
    },
};
/** Deux tailles : 14 px (`sm`) et 20 px (`md`). */
export const Tailles = {
    render: () => (_jsxs("div", { className: "flex items-center gap-4", children: [_jsx(Spinner, { label: "Petite" }), _jsx(Spinner, { size: "md", label: "Moyenne" })] })),
    play: async ({ canvasElement }) => {
        const rings = canvasElement.querySelectorAll("[data-spinner]");
        await expect(rings[0].offsetWidth).toBe(14);
        await expect(rings[1].offsetWidth).toBe(20);
    },
};
/** Décorative, à côté d'un texte qui dit l'attente : cachée aux lecteurs d'écran, pas de `status`. */
export const Decorative = {
    render: () => (_jsxs("span", { className: "inline-flex items-center gap-2 font-sans text-sm text-fg-2", children: [_jsx(Spinner, { decorative: true }), "Synchronisation\u2026"] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryByRole("status")).toBeNull();
        await expect(ring(canvasElement)).toHaveAttribute("aria-hidden", "true");
    },
};
/** Animation `socle-spin` : 0,8 s par tour ; 2,4 s (trois fois plus lent) si le mouvement est réduit (D-014). */
export const Mouvement = {
    play: async ({ canvasElement }) => {
        const style = getComputedStyle(ring(canvasElement));
        await expect(style.animationName).toBe("socle-spin");
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        await expect(style.animationDuration).toBe(reduced ? "2.4s" : "0.8s");
    },
};
