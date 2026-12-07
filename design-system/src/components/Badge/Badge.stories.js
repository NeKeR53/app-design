import { jsx as _jsx } from "react/jsx-runtime";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge, BadgeDot } from "./Badge";
const meta = {
    title: "Composants/Badge",
    component: Badge,
    parameters: { layout: "padded" },
    args: { children: "En retard", tone: "warning" },
};
export default meta;
const body = () => within(document.body);
const TONES = [
    ["neutral", "Archivé"],
    ["pending", "À venir"],
    ["info", "Nouveau"],
    ["success", "Terminé"],
    ["warning", "En retard"],
    ["danger", "Bloqué"],
    ["running", "En cours d'exécution"],
];
export const ParDefaut = {};
/** Les sept tons (D-161, D-496) : le libellé est toujours visible (D-160). */
export const Tons = {
    render: () => (_jsx("div", { className: "flex flex-wrap gap-4", children: TONES.map(([t, l]) => (_jsx(Badge, { tone: t, children: l }, t))) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        for (const [, l] of TONES)
            await expect(c.getByText(l)).toBeVisible();
    },
};
/** Libellé trop long : coupé, sans retour à la ligne. */
export const LibelleLong = {
    render: () => (_jsx("div", { className: "w-32", children: _jsx(Badge, { tone: "info", children: "En attente de validation par le responsable" }) })),
    play: async ({ canvasElement }) => {
        const label = within(canvasElement).getByText(/En attente/);
        await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    },
};
/** Point seul : nommé, joignable au clavier, info-bulle au focus (D-162). */
export const PointSeul = {
    render: () => (_jsx("div", { className: "flex gap-2 pt-10", children: TONES.map(([t, l]) => (_jsx(BadgeDot, { tone: t, label: l }, t))) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getAllByRole("img")).toHaveLength(TONES.length);
        await userEvent.tab();
        await expect(c.getByRole("img", { name: "Archivé" })).toHaveFocus();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await expect(tip).toHaveTextContent("Archivé");
        const box = c.getByRole("img", { name: "Archivé" }).getBoundingClientRect();
        await expect(box.width).toBeGreaterThanOrEqual(24);
    },
};
/** Hors d'une grille, le point reste dans l'ordre de tabulation ; dans `Table`, voir « Point dans la grille ». */
export const PointHorsGrille = {
    render: () => _jsx(BadgeDot, { tone: "success", label: "Termin\u00E9" }),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole("img", { name: "Terminé" })).toHaveAttribute("tabindex", "0");
    },
};
/**
 * Couleurs forcées (D-497) : chaque point porte son ton en `data-tone`, que la feuille de style lit pour
 * dessiner la forme (rond, losange, carré, anneau, creux). Le rendu se vérifie avec l'émulation
 * « forced-colors: active » des outils du navigateur ; ici, on vérifie l'attribut.
 */
export const ContrasteEleve = {
    render: () => (_jsx("div", { className: "flex flex-wrap gap-4", children: TONES.map(([t, l]) => (_jsx(Badge, { tone: t, children: l }, t))) })),
    play: async ({ canvasElement }) => {
        const dots = canvasElement.querySelectorAll(".socle-dot");
        await expect(dots).toHaveLength(TONES.length);
        await expect([...dots].map((d) => d.getAttribute("data-tone"))).toEqual(TONES.map(([t]) => t));
    },
};
