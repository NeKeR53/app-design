import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { DropdownMenu, useContextMenu } from "./DropdownMenu";
import { IconButton } from "../IconButton/IconButton";
import { Button } from "../Button/Button";
import { Copy, MoreHorizontal, Pencil, Plus, Search, Settings, X } from "../../icons";
const meta = {
    title: "Composants/DropdownMenu",
    component: DropdownMenu,
    parameters: { layout: "padded" },
};
export default meta;
const body = () => within(document.body);
const onRename = fn();
const ElementMenu = () => (_jsxs(DropdownMenu, { label: "Actions sur l'\u00E9l\u00E9ment", trigger: _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "Plus d'actions" }), children: [_jsx(DropdownMenu.Item, { label: "Nouveau document", icon: _jsx(Plus, {}), shortcut: "Mod+N" }), _jsx(DropdownMenu.Item, { label: "Rechercher", icon: _jsx(Search, {}), shortcut: "Mod+K" }), _jsx(DropdownMenu.Item, { label: "Renommer\u2026", onAction: onRename }), _jsxs(DropdownMenu.Submenu, { label: "D\u00E9placer vers", children: [_jsx(DropdownMenu.Item, { label: "Achats" }), _jsx(DropdownMenu.Item, { label: "Compta" }), _jsx(DropdownMenu.Item, { label: "RH" })] }), _jsx(DropdownMenu.Separator, {}), _jsx(DropdownMenu.Item, { label: "R\u00E9glages", icon: _jsx(Settings, {}), shortcut: "Mod+," }), _jsx(DropdownMenu.Separator, {}), _jsx(DropdownMenu.Item, { label: "Supprimer", danger: true })] }));
export const ParDefaut = { render: () => _jsx(ElementMenu, {}) };
/** Le clavier ouvre le menu sur le premier élément ; Échap rend le focus au bouton. */
export const Ouverture = {
    render: () => _jsx(ElementMenu, {}),
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Plus d'actions" });
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        const menu = await waitFor(() => body().getByRole("menu"));
        await waitFor(() => expect(document.activeElement).toHaveTextContent("Nouveau document"));
        await expect(within(menu).getAllByRole("menuitem").length).toBeGreaterThan(3);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
        // React Aria rend le focus au bouton juste après la fermeture : on l'attend.
        await waitFor(() => expect(document.activeElement).toBe(button));
    },
};
/** Un clic déclenche l'action et ferme le menu. */
export const Action = {
    render: () => _jsx(ElementMenu, {}),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Plus d'actions" }));
        await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: /Renommer/ })));
        await expect(onRename).toHaveBeenCalled();
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    },
};
/** Sous-menu sur un niveau : flèche droite l'ouvre, flèche gauche le referme (D-051). */
export const SousMenu = {
    render: () => _jsx(ElementMenu, {}),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Plus d'actions" }));
        const item = await waitFor(() => body().getByRole("menuitem", { name: /Déplacer vers/ }));
        item.focus();
        await userEvent.keyboard("{ArrowRight}");
        await waitFor(() => expect(body().getAllByRole("menu")).toHaveLength(2));
        await userEvent.keyboard("{ArrowLeft}");
        await waitFor(() => expect(body().getAllByRole("menu")).toHaveLength(1));
    },
};
/** Choix : coche à droite ; un choix unique ferme le menu (D-050). */
export const Choix = {
    render: () => {
        const [sort, setSort] = useState(new Set(["date"]));
        return (_jsx(DropdownMenu, { label: "Trier", trigger: _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "Trier" }), children: _jsxs(DropdownMenu.Section, { title: "Trier par", selectionMode: "single", selectedKeys: sort, onSelectionChange: setSort, children: [_jsx(DropdownMenu.Item, { id: "name", label: "Nom" }), _jsx(DropdownMenu.Item, { id: "date", label: "Date de modification" })] }) }));
    },
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Trier" });
        await userEvent.click(button);
        await expect(await waitFor(() => body().getByRole("menuitemradio", { name: "Date de modification" }))).toHaveAttribute("aria-checked", "true");
        await userEvent.click(body().getByRole("menuitemradio", { name: "Nom" }));
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
        await userEvent.click(button);
        await expect(await waitFor(() => body().getByRole("menuitemradio", { name: "Nom" }))).toHaveAttribute("aria-checked", "true");
    },
};
/** Les libellés restent alignés : place réservée pour l'icône (D-047). */
export const Placement = {
    render: () => _jsx(ElementMenu, {}),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Plus d'actions" }));
        const items = await waitFor(() => body().getAllByRole("menuitem"));
        const left = (name) => items.find((i) => name.test(i.textContent ?? "")).querySelector("span.truncate").getBoundingClientRect().left;
        await waitFor(() => expect(left(/Renommer/)).toBe(left(/Nouveau document/)));
        await expect(items.find((i) => /Nouveau/.test(i.textContent ?? ""))).toHaveAttribute("aria-keyshortcuts");
        const menu = body().getByRole("menu").getBoundingClientRect();
        await expect(menu.right).toBeLessThanOrEqual(window.innerWidth);
    },
};
/* ---------- Ouverture à un point, au clic droit (D-327) ---------- */
const onOpenRow = fn();
const rows = ["Refonte du site", "Application mobile", "Rapport annuel"];
function RowsWithContextMenu() {
    const { targetProps, menuProps } = useContextMenu();
    const [target, setTarget] = useState(rows[0]);
    return (_jsxs("div", { className: "w-80 border border-line", children: [rows.map((name) => (_jsx("div", { tabIndex: 0, className: "flex h-(--row-h) items-center border-b border-line px-3 outline-none last:border-b-0 focus-visible:bg-hover", onContextMenu: (e) => {
                    setTarget(name);
                    targetProps.onContextMenu(e);
                }, onKeyDown: (e) => {
                    setTarget(name);
                    targetProps.onKeyDown(e);
                }, children: name }, name))), _jsxs(DropdownMenu, { label: `Actions sur « ${target} »`, title: target, ...menuProps, children: [_jsx(DropdownMenu.Item, { label: "Ouvrir", onAction: () => onOpenRow(target) }), _jsx(DropdownMenu.Item, { label: "Renommer\u2026" }), _jsx(DropdownMenu.Separator, {}), _jsx(DropdownMenu.Item, { label: "Supprimer\u2026", danger: true })] })] }));
}
/** Clic droit : le menu s'ouvre au point du clic, avec l'objet en titre ; un choix le ferme (D-327). */
export const ClicDroit = {
    render: () => _jsx(RowsWithContextMenu, {}),
    play: async ({ canvasElement }) => {
        const row = within(canvasElement).getByText("Application mobile");
        const r = row.getBoundingClientRect();
        await userEvent.pointer({ keys: "[MouseRight]", target: row, coords: { clientX: r.left + 40, clientY: r.top + 10 } });
        const menu = await waitFor(() => body().getByRole("menu", { name: "Actions sur « Application mobile »" }));
        const box = menu.getBoundingClientRect();
        await expect(Math.abs(box.left - (r.left + 40))).toBeLessThan(12);
        await expect(body().getAllByText("Application mobile").length).toBe(2);
        await waitFor(() => expect(document.activeElement).toHaveTextContent("Ouvrir"));
        await userEvent.keyboard("{Enter}");
        await expect(onOpenRow).toHaveBeenCalledWith("Application mobile");
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    },
};
/** Maj+F10 sur la ligne : le menu s'ouvre sous elle ; Échap le ferme (D-327). */
export const ClavierContextuel = {
    render: () => _jsx(RowsWithContextMenu, {}),
    play: async () => {
        await userEvent.tab();
        await userEvent.keyboard("{Shift>}{F10}{/Shift}");
        await waitFor(() => body().getByRole("menu", { name: "Actions sur « Refonte du site »" }));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    },
};
/** Ouvert à un point : un défilement le ferme (D-327). */
export const FermeAuDefilement = {
    render: () => _jsx(RowsWithContextMenu, {}),
    play: async ({ canvasElement }) => {
        const row = within(canvasElement).getByText("Rapport annuel");
        await userEvent.pointer({ keys: "[MouseRight]", target: row });
        await waitFor(() => body().getByRole("menu"));
        window.dispatchEvent(new Event("scroll"));
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    },
};
/** Titre facultatif sur un menu à bouton. */
export const AvecTitre = {
    render: () => (_jsxs(DropdownMenu, { label: "Actions sur rapport.pdf", title: "rapport.pdf", trigger: _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "Plus d'actions" }), children: [_jsx(DropdownMenu.Item, { label: "Ouvrir" }), _jsx(DropdownMenu.Item, { label: "T\u00E9l\u00E9charger" })] })),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Plus d'actions" }));
        await waitFor(() => expect(body().getByText("rapport.pdf")).toBeVisible());
        await userEvent.keyboard("{Escape}");
    },
};
const onArchive = fn();
const onExport = fn();
/**
 * Élément inactif avec une raison : atteint aux flèches, `aria-disabled`, raison sous le libellé
 * et en description ; le choisir ne fait rien et laisse le menu ouvert.
 */
export const InactifAvecRaison = {
    render: () => (_jsxs(DropdownMenu, { label: "Actions sur le rapport", trigger: _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "Plus d'actions" }), children: [_jsx(DropdownMenu.Item, { label: "Renommer\u2026", onAction: onRename }), _jsx(DropdownMenu.Item, { label: "Archiver", onAction: onArchive, disabledReason: "Un rapport en cours ne peut pas \u00EAtre archiv\u00E9." }), _jsx(DropdownMenu.Item, { label: "Exporter", onAction: onExport })] })),
    play: async ({ canvasElement }) => {
        onArchive.mockClear();
        const button = within(canvasElement).getByRole("button", { name: "Plus d'actions" });
        button.focus();
        await userEvent.keyboard("{ArrowDown}");
        await waitFor(() => expect(document.activeElement).toHaveTextContent("Renommer"));
        await userEvent.keyboard("{ArrowDown}");
        const item = body().getByRole("menuitem", { name: "Archiver" });
        await expect(document.activeElement).toBe(item);
        await expect(item).toHaveAttribute("aria-disabled", "true");
        await expect(item).toHaveAccessibleDescription("Un rapport en cours ne peut pas être archivé.");
        await expect(item).toHaveTextContent("Un rapport en cours ne peut pas être archivé.");
        await userEvent.keyboard("{Enter}");
        await userEvent.click(item);
        await expect(onArchive).not.toHaveBeenCalled();
        await expect(body().getByRole("menu")).toBeInTheDocument();
        // La flèche continue après l'élément inactif.
        item.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(document.activeElement).toHaveTextContent("Exporter");
        await userEvent.keyboard("{Escape}");
    },
};
const onMove = fn();
const FOLDERS = ["Atlas", "Borée", "Calypso", "Dédale", "Éole", "Frégate", "Galatée", "Hélios", "Iris"];
/** Menu long (D-514) : dès 8 éléments, un filtre en tête ; sections gardées, « Aucun résultat », compteur par élément. */
export const MenuFiltrable = {
    render: () => (_jsxs(DropdownMenu, { label: "D\u00E9placer vers", trigger: _jsx(Button, { children: "D\u00E9placer vers\u2026" }), children: [_jsx(DropdownMenu.Section, { title: "Projets actifs", children: FOLDERS.slice(0, 5).map((f, i) => (_jsx(DropdownMenu.Item, { label: f, meta: i * 3, onAction: () => onMove(f) }, f))) }), _jsx(DropdownMenu.Section, { title: "Archives", children: FOLDERS.slice(5).map((f) => (_jsx(DropdownMenu.Item, { label: f, onAction: () => onMove(f) }, f))) })] })),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Déplacer vers…" }));
        const filter = await waitFor(() => body().getByRole("searchbox", { name: "Filtrer le menu" }));
        await waitFor(() => expect(filter).toHaveFocus());
        await expect(body().getByRole("menuitem", { name: /Dédale/ })).toHaveTextContent("9");
        // Sans tenir compte des accents.
        await userEvent.keyboard("eole");
        await waitFor(() => expect(body().getAllByRole("menuitem")).toHaveLength(1));
        await userEvent.keyboard("{ArrowDown}{Enter}");
        await expect(onMove).toHaveBeenCalledWith("Éole");
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Déplacer vers…" }));
        await waitFor(() => expect(body().getByRole("searchbox")).toHaveFocus());
        await userEvent.keyboard("zzz");
        await waitFor(() => expect(body().getByRole("menu")).toHaveTextContent("Aucun résultat"));
    },
};
const onIcon = fn();
/** Rangée d'icônes (D-523) : nom et raccourci en info-bulle ; ← → ; l'action destructrice en dernier, en rouge. */
export const RangeeDIcones = {
    render: () => (_jsxs(DropdownMenu, { label: "Actions sur la carte", layout: "icons", trigger: _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "Actions sur la carte" }), children: [_jsx(DropdownMenu.Item, { label: "Supprimer", icon: _jsx(X, {}), danger: true, onAction: () => onIcon("delete") }), _jsx(DropdownMenu.Item, { label: "Renommer", icon: _jsx(Pencil, {}), shortcut: "F2", onAction: () => onIcon("rename") }), _jsx(DropdownMenu.Item, { label: "Copier", icon: _jsx(Copy, {}), shortcut: "Mod+C", onAction: () => onIcon("copy") })] })),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Actions sur la carte" }));
        const menu = await waitFor(() => body().getByRole("menu", { name: "Actions sur la carte" }));
        await expect(menu).toHaveAttribute("aria-orientation", "horizontal");
        const items = within(menu).getAllByRole("menuitem");
        await expect(items.map((i) => i.getAttribute("aria-label"))).toEqual(["Renommer", "Copier", "Supprimer"]);
        await waitFor(() => expect(items[0]).toHaveFocus());
        await userEvent.keyboard("{ArrowRight}");
        await expect(items[1]).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(onIcon).toHaveBeenCalledWith("copy");
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
    },
};
