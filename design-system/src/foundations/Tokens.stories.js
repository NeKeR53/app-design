import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect } from "storybook/test";
import { CHART_SEQ_TOKENS, CHART_TOKENS, COLOR_TOKENS, RADIUS_TOKENS, SHADOW_TOKENS, SPACE_TOKENS, TEXT_TOKENS } from "./tokens";
const meta = {
    title: "Fondations/Tokens",
    parameters: { layout: "fullscreen" },
};
export default meta;
const read = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const Couleurs = {
    render: () => (_jsx("div", { className: "grid gap-2", style: { gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }, children: COLOR_TOKENS.map(([name, role]) => (_jsxs("div", { className: "flex items-center gap-3 rounded-md border border-line p-2", children: [_jsx("span", { className: "size-8 rounded-sm border border-line", style: { background: `var(${name})` } }), _jsxs("span", { className: "min-w-0", children: [_jsx("code", { className: "text-sm", children: name }), _jsx("span", { className: "block text-sm text-fg-2", children: role })] })] }, name))) })),
    play: async () => {
        // Chaque rôle de couleur est défini.
        for (const [name] of COLOR_TOKENS)
            await expect(read(name)).not.toBe("");
        // Le mode sombre inverse les surfaces (D-005, D-012).
        const root = document.documentElement;
        const before = root.dataset.theme;
        root.dataset.theme = "light";
        const light = read("--surface");
        root.dataset.theme = "dark";
        const dark = read("--surface");
        if (before)
            root.dataset.theme = before;
        else
            delete root.dataset.theme;
        await expect(light).not.toBe(dark);
    },
};
/**
 * Couleurs des graphiques (D-338). Ordre fixe : la série 1 prend --chart-1, la 2 --chart-2…
 * Au-delà de 8 séries, on regroupe (« Autres ») au lieu de reprendre la liste. Les couleurs
 * d'état (succès, alerte, erreur) ne servent pas de couleurs de série.
 */
export const Graphiques = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4 p-4", children: [_jsxs("div", { children: [_jsx("p", { className: "mt-0 mb-2 text-sm text-fg-2", children: "Cat\u00E9gories (ordre fixe)" }), _jsx("div", { className: "flex flex-wrap gap-2", children: CHART_TOKENS.map((name) => (_jsxs("span", { className: "flex flex-col items-center gap-1", children: [_jsx("span", { "data-token": name, className: "h-8 w-14 rounded-sm", style: { background: `var(${name})` } }), _jsx("code", { className: "text-xs", children: name })] }, name))) })] }), _jsxs("div", { children: [_jsx("p", { className: "mt-0 mb-2 text-sm text-fg-2", children: "S\u00E9quentiel (du clair au fonc\u00E9 en mode clair)" }), _jsx("div", { className: "flex gap-0", children: CHART_SEQ_TOKENS.map((name) => (_jsxs("span", { className: "flex flex-col items-center gap-1", children: [_jsx("span", { "data-token": name, className: "h-8 w-14", style: { background: `var(${name})` } }), _jsx("code", { className: "text-xs", children: name })] }, name))) })] })] })),
    play: async () => {
        const root = document.documentElement;
        const before = root.dataset.theme;
        try {
            root.dataset.theme = "light";
            await expect(read("--chart-1")).toBe("#2a78d6");
            await expect(read("--chart-8")).toBe("#e34948");
            await expect(read("--chart-seq-1")).toBe("#cde2fb");
            await expect(read("--chart-seq-5")).toBe("#104281");
            // Huit couleurs distinctes : aucune répétition dans la liste.
            await expect(new Set(CHART_TOKENS.map(read)).size).toBe(8);
            root.dataset.theme = "dark";
            await expect(read("--chart-1")).toBe("#3987e5");
            await expect(read("--chart-seq-1")).toBe("#104281");
            await expect(read("--chart-seq-5")).toBe("#86b6ef");
        }
        finally {
            if (before)
                root.dataset.theme = before;
            else
                delete root.dataset.theme;
        }
    },
};
export const Typographie = {
    render: () => (_jsx("div", { className: "grid gap-3", children: TEXT_TOKENS.map((name) => (_jsxs("div", { className: "flex items-baseline gap-4", children: [_jsx("code", { className: "w-24 text-sm text-fg-2", children: name }), _jsx("span", { style: { fontSize: `var(${name})` }, children: "Demandes \u00E0 traiter" })] }, name))) })),
    play: async () => {
        // La densité desktop réduit la taille du texte (D-004).
        const root = document.documentElement;
        const before = root.dataset.density;
        root.dataset.density = "web";
        const web = parseFloat(read("--fs-md"));
        root.dataset.density = "desktop";
        const desktop = parseFloat(read("--fs-md"));
        root.dataset.density = before ?? "web";
        await expect(desktop).toBeLessThan(web);
    },
};
export const EspacementsRayonsOmbres = {
    name: "Espacements, rayons, ombres",
    render: () => (_jsxs("div", { className: "grid gap-6", children: [_jsx("div", { className: "grid gap-1", children: SPACE_TOKENS.map((name) => (_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("code", { className: "w-24 text-sm text-fg-2", children: name }), _jsx("span", { className: "h-3 rounded-sm bg-fg", style: { width: `var(${name})` } })] }, name))) }), _jsxs("div", { className: "flex flex-wrap gap-4", children: [RADIUS_TOKENS.map((name) => (_jsx("div", { className: "grid size-24 place-items-center border border-fg-3 text-sm", style: { borderRadius: `var(${name})` }, children: name }, name))), SHADOW_TOKENS.map((name) => (_jsx("div", { className: "grid size-24 place-items-center rounded-md bg-surface-raised text-sm", style: { boxShadow: `var(${name})` }, children: name }, name)))] })] })),
};
