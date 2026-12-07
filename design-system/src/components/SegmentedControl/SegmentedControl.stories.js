import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Columns, ListDetail } from "../../icons";
import { SegmentedControl } from "./SegmentedControl";
const meta = {
    title: "Composants/SegmentedControl",
    component: SegmentedControl,
    parameters: { layout: "padded" },
};
export default meta;
const views = [
    { value: "list", label: "Liste" },
    { value: "grid", label: "Grille" },
    { value: "card", label: "Carte" },
];
/** Carte du segment choisi. */
const CARD = ".bg-segment-selected";
/** Fond `--field` ; le segment choisi est une carte claire (`--surface`, `shadow-sm`). Défaut : la première option. */
export const ParDefaut = {
    args: { label: "Affichage", options: views },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const group = c.getByRole("radiogroup", { name: "Affichage" });
        const probe = document.createElement("div");
        probe.style.background = "var(--field)";
        group.append(probe);
        await expect(getComputedStyle(group).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
        probe.remove();
        const list = c.getByRole("radio", { name: "Liste" });
        await expect(list).toBeChecked();
        // Une seule carte, dans le segment choisi, à sa taille.
        const chosen = list.closest("label");
        const cards = [...group.querySelectorAll(CARD)];
        await expect(cards).toHaveLength(1);
        const card = cards[0];
        await expect(chosen.contains(card)).toBe(true);
        await expect(card.getBoundingClientRect().width).toBeCloseTo(chosen.getBoundingClientRect().width, 0);
        await expect(getComputedStyle(card).boxShadow).not.toBe("none");
        await expect(getComputedStyle(card).backgroundColor).not.toBe(getComputedStyle(group).backgroundColor);
    },
};
/** Un seul arrêt de Tab ; les flèches déplacent et choisissent ; le choix s'applique tout de suite. */
export const Clavier = {
    args: { label: "Affichage", options: views, onChange: fn() },
    play: async ({ args, canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.tab();
        await expect(c.getByRole("radio", { name: "Liste" })).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(c.getByRole("radio", { name: "Grille" })).toBeChecked();
        await expect(args.onChange).toHaveBeenLastCalledWith("grid");
        await userEvent.keyboard("{ArrowRight}");
        await expect(c.getByRole("radio", { name: "Carte" })).toBeChecked();
        // Le parcours boucle ; bas et haut font comme droite et gauche.
        await userEvent.keyboard("{ArrowRight}");
        await expect(c.getByRole("radio", { name: "Liste" })).toBeChecked();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(c.getByRole("radio", { name: "Carte" })).toBeChecked();
        await userEvent.keyboard("{ArrowUp}");
        await expect(c.getByRole("radio", { name: "Grille" })).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(c.getByRole("radio", { name: "Carte" })).toBeChecked();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(c.getByRole("radio", { name: "Grille" })).toHaveFocus();
        // Tab quitte le groupe : un seul arrêt.
        await userEvent.tab();
        await expect(canvasElement.contains(document.activeElement)).toBe(false);
    },
};
/** Clic : choix immédiat. Contrôlé par l'app (`value`, `onChange`). */
export const Controle = {
    render: () => {
        const [v, setV] = useState("grid");
        return (_jsxs("div", { className: "flex flex-col gap-2 font-sans text-sm", children: [_jsx(SegmentedControl, { label: "Affichage", options: views, value: v, onChange: setV }), _jsx("span", { "data-testid": "value", children: v })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("radio", { name: "Grille" })).toBeChecked();
        await userEvent.click(c.getByText("Carte"));
        await expect(c.getByRole("radio", { name: "Carte" })).toBeChecked();
        await expect(c.getByTestId("value")).toHaveTextContent("card");
    },
};
/** Icône et libellé ; ou icône seule : le libellé reste le nom accessible et s'affiche en info-bulle au focus. */
export const Icones = {
    render: () => (_jsxs("div", { className: "flex flex-col items-start gap-4", children: [_jsx(SegmentedControl, { label: "Disposition", options: [
                    { value: "list", label: "Liste", icon: _jsx(ListDetail, {}) },
                    { value: "cols", label: "Colonnes", icon: _jsx(Columns, {}) },
                ] }), _jsx(SegmentedControl, { label: "Disposition compacte", options: [
                    { value: "list", label: "Liste", icon: _jsx(ListDetail, {}), hideLabel: true },
                    { value: "cols", label: "Colonnes", icon: _jsx(Columns, {}), hideLabel: true },
                ] })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const compact = c.getByRole("radiogroup", { name: "Disposition compacte" });
        const cols = within(compact).getByRole("radio", { name: "Colonnes" });
        await expect(within(compact).getByText("Colonnes")).toHaveClass("sr-only");
        within(compact).getByRole("radio", { name: "Liste" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(cols).toBeChecked();
        await waitFor(() => expect(within(document.body).getByRole("tooltip")).toHaveTextContent("Colonnes"));
        await userEvent.tab();
        await waitFor(() => expect(within(document.body).queryByRole("tooltip")).toBeNull());
    },
};
/**
 * La carte glisse vers le nouveau choix en `--dur-fast`, derrière les libellés ; le choix est immédiat (D-460).
 * Aucune animation au premier affichage, ni en mouvement réduit.
 */
export const Glissement = {
    args: { label: "Affichage", options: views, onChange: fn() },
    play: async ({ args, canvasElement }) => {
        const c = within(canvasElement);
        const group = c.getByRole("radiogroup", { name: "Affichage" });
        const card = () => group.querySelector(CARD);
        const label = (name) => c.getByRole("radio", { name }).closest("label");
        const left = (el) => el.getBoundingClientRect().left;
        await expect(card().getAnimations()).toHaveLength(0);
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // Derrière les libellés : la carte qui passe ne les cache pas.
        await expect(getComputedStyle(group).isolation).toBe("isolate");
        await expect(getComputedStyle(card()).zIndex).toBe("-1");
        const slides = [];
        group.addEventListener("transitionend", (e) => {
            if (e.target.matches(CARD))
                slides.push(e);
        });
        label("Carte").click();
        await waitFor(() => expect(c.getByRole("radio", { name: "Carte" })).toBeChecked());
        await expect(args.onChange).toHaveBeenLastCalledWith("card");
        await waitFor(() => expect(Math.abs(left(card()) - left(label("Carte")))).toBeLessThan(0.5));
        if (reduced)
            await expect(slides).toHaveLength(0);
        else
            await waitFor(() => expect(slides.some((e) => e.propertyName === "translate")).toBe(true));
        // Choix très rapprochés : une seule carte, au bon endroit.
        label("Liste").click();
        label("Grille").click();
        await waitFor(() => expect(c.getByRole("radio", { name: "Grille" })).toBeChecked());
        await waitFor(() => {
            expect(group.querySelectorAll(CARD)).toHaveLength(1);
            expect(Math.abs(left(card()) - left(label("Grille")))).toBeLessThan(0.5);
        });
    },
};
/** Option désactivée : sautée par les flèches. Groupe désactivé : 40 %. */
export const Desactive = {
    render: () => (_jsxs("div", { className: "flex flex-col items-start gap-4", children: [_jsx(SegmentedControl, { label: "P\u00E9riode", options: [{ value: "d", label: "Jour" }, { value: "w", label: "Semaine", isDisabled: true }, { value: "m", label: "Mois" }] }), _jsx(SegmentedControl, { label: "Affichage", options: views, isDisabled: true })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const period = within(c.getByRole("radiogroup", { name: "Période" }));
        period.getByRole("radio", { name: "Jour" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(period.getByRole("radio", { name: "Mois" })).toBeChecked();
        const off = c.getByRole("radiogroup", { name: "Affichage" });
        await expect(getComputedStyle(off).opacity).toBe("0.4");
        for (const r of within(off).getAllByRole("radio"))
            await expect(r).toBeDisabled();
    },
};
/** La hauteur suit la densité : `--row-h` (34 px en web, 28 px en desktop). */
export const Densite = {
    render: () => (_jsxs("div", { className: "flex flex-col items-start gap-4", children: [_jsx("div", { "data-density": "web", children: _jsx(SegmentedControl, { label: "Web", options: views }) }), _jsx("div", { "data-density": "desktop", children: _jsx(SegmentedControl, { label: "Desktop", options: views }) })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("radiogroup", { name: "Web" }).getBoundingClientRect().height).toBe(34);
        await expect(c.getByRole("radiogroup", { name: "Desktop" }).getBoundingClientRect().height).toBe(28);
    },
};
/** Sombre : le segment choisi est plus clair que le rail, jamais un creux ; libellés non choisis au-dessus de 4,5:1 (D-436). */
export const Sombre = {
    globals: { theme: "dark" },
    render: () => _jsx(SegmentedControl, { label: "\u00C9tat", options: [{ value: "all", label: "Toutes" }, { value: "failed", label: "En échec (1)" }, { value: "running", label: "En cours (2)" }], defaultValue: "all" }),
    play: async ({ canvasElement }) => {
        const rgb = (c) => c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
        const lum = (c) => {
            const [r, g, b] = rgb(c).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a, b) => {
            const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
            return (hi + 0.05) / (lo + 0.05);
        };
        const group = within(canvasElement).getByRole("radiogroup", { name: "État" });
        const rail = getComputedStyle(group).backgroundColor;
        const label = (name) => within(group).getByRole("radio", { name }).closest("label");
        const on = getComputedStyle(label("Toutes"));
        const card = getComputedStyle(group.querySelector(CARD));
        const off = getComputedStyle(label("En échec (1)"));
        await expect(lum(card.backgroundColor)).toBeGreaterThan(lum(rail));
        await expect(ratio(off.color, rail)).toBeGreaterThanOrEqual(4.5);
        await expect(ratio(on.color, card.backgroundColor)).toBeGreaterThanOrEqual(4.5);
    },
};
const onFilters = fn();
const statuses = [
    { value: "todo", label: "À faire", meta: 12 },
    { value: "doing", label: "En cours", meta: 4 },
    { value: "review", label: "En revue", meta: 2 },
    { value: "blocked", label: "Bloqué", meta: 1 },
    { value: "done", label: "Terminé", meta: 37 },
    { value: "dropped", label: "Abandonné", meta: 3 },
    { value: "archived", label: "Archivé", meta: 0 },
];
/** Jusqu'à 7 options, compteur par option, plusieurs choix à la fois (D-513). */
export const PlusieursChoix = {
    render: () => _jsx(SegmentedControl, { label: "Statuts affich\u00E9s", selectionMode: "multiple", options: statuses, defaultValues: ["todo"], onValuesChange: onFilters }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const todo = c.getByRole("button", { name: /À faire/ });
        await expect(todo).toHaveAttribute("aria-pressed", "true");
        await expect(todo).toHaveTextContent("12");
        await userEvent.click(c.getByRole("button", { name: /En cours/ }));
        await expect(onFilters).toHaveBeenLastCalledWith(new Set(["todo", "doing"]));
        // Flèches entre les segments, Espace bascule.
        await userEvent.keyboard("{ArrowRight}{ }");
        await expect(c.getByRole("button", { name: /En revue/ })).toHaveAttribute("aria-pressed", "true");
        await userEvent.click(todo);
        await expect(todo).toHaveAttribute("aria-pressed", "false");
        await expect(c.getAllByRole("button")).toHaveLength(7);
    },
};
/** Un seul choix avec compteurs. */
export const AvecCompteurs = {
    render: () => _jsx(SegmentedControl, { label: "Vue", options: statuses.slice(0, 3) }),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole("radio", { name: /À faire/ })).toBeChecked();
        await expect(within(canvasElement).getByText("4")).toBeInTheDocument();
    },
};
