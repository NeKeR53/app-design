import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Tag, TagGroup } from "./Tag";
const meta = {
    title: "Composants/Tag",
    component: TagGroup,
    subcomponents: { Tag },
    parameters: { layout: "padded" },
};
export default meta;
/** Compare une couleur calculée à celle d'un token. */
function sameColor(el, token, prop = "backgroundColor") {
    const probe = document.createElement("div");
    probe.style.background = `var(${token})`;
    probe.style.color = `var(${token})`;
    document.body.append(probe);
    const ok = getComputedStyle(el)[prop] === getComputedStyle(probe)[prop];
    probe.remove();
    return ok;
}
/** Pastille neutre : fond `--field`, texte `--fg`, rayon 4 px, hauteur `--btn-h-sm` (D-362). */
export const ParDefaut = {
    render: () => (_jsxs(TagGroup, { label: "\u00C9tiquettes du ticket", children: [_jsx(Tag, { id: "urgent", children: "Urgent" }), _jsx(Tag, { id: "client", children: "Client" }), _jsx(Tag, { id: "interne", children: "Interne" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("grid", { name: "Étiquettes du ticket" })).toBeVisible();
        const tag = c.getByRole("row", { name: "Urgent" });
        await expect(sameColor(tag, "--field")).toBe(true);
        await expect(sameColor(tag, "--fg", "color")).toBe(true);
        await expect(getComputedStyle(tag).borderTopLeftRadius).toBe("4px");
        const probe = document.createElement("div");
        probe.style.height = "var(--btn-h-sm)";
        canvasElement.append(probe);
        await expect(tag.getBoundingClientRect().height).toBe(probe.getBoundingClientRect().height);
        probe.remove();
        // Sans `onRemove`, pas de croix ; sans `selectionMode`, rien n'est choisi.
        await expect(c.queryByRole("button")).toBeNull();
        await expect(tag).not.toHaveAttribute("aria-selected");
    },
};
const initial = [
    { id: "urgent", label: "Urgent" },
    { id: "client", label: "Client" },
    { id: "interne", label: "Interne" },
];
function Removable(props) {
    const [tags, setTags] = useState(initial);
    return (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsx("button", { type: "button", className: "w-fit", children: "Avant" }), _jsx(TagGroup, { label: "\u00C9tiquettes du ticket", emptyText: "Aucune \u00E9tiquette", ...props, onRemove: (ids) => {
                    props.onRemove?.(ids);
                    setTags((t) => t.filter((x) => !ids.includes(x.id)));
                }, children: tags.map((t) => (_jsx(Tag, { id: t.id, children: t.label }, t.id))) }), _jsx("button", { type: "button", className: "w-fit", children: "Apr\u00E8s" })] }));
}
/** La croix « Retirer <nom> » retire l'étiquette ; `onRemove` reçoit son id (D-362). */
export const Retrait = {
    render: (args) => _jsx(Removable, { ...args }),
    args: { onRemove: fn() },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Retirer Client" }));
        await expect(args.onRemove).toHaveBeenCalledWith(["client"]);
        await waitFor(() => expect(c.queryByRole("row", { name: "Client" })).toBeNull());
        await expect(c.getAllByRole("row")).toHaveLength(2);
    },
};
/** Un seul arrêt de Tab ; les flèches vont d'étiquette en étiquette ; Suppr et Retour arrière retirent (D-362). */
export const RetraitAuClavier = {
    render: () => _jsx(Removable, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Avant" }));
        await userEvent.tab();
        await expect(c.getByRole("row", { name: "Urgent" })).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(c.getByRole("row", { name: "Client" })).toHaveFocus();
        // Un seul arrêt : Tab quitte le groupe (la croix n'est pas un arrêt de plus).
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "Après" })).toHaveFocus();
        await userEvent.tab({ shift: true });
        await expect(c.getByRole("row", { name: "Client" })).toHaveFocus();
        await userEvent.keyboard("{Delete}");
        await waitFor(() => expect(c.queryByRole("row", { name: "Client" })).toBeNull());
        // Le focus reste dans le groupe, sur une étiquette voisine.
        await waitFor(() => expect(c.getByRole("grid").contains(document.activeElement)).toBe(true));
        await userEvent.keyboard("{Backspace}");
        await waitFor(() => expect(c.getAllByRole("row")).toHaveLength(1));
        await userEvent.keyboard("{Backspace}");
        // Groupe vide : le texte d'état vide s'affiche.
        await waitFor(() => expect(c.getByText("Aucune étiquette")).toBeVisible());
    },
};
/** Sélection multiple, pour filtrer : fond `--selected`, coche, `aria-selected` ; clic ou Espace (D-362). */
export const SelectionMultiple = {
    render: (args) => (_jsxs(TagGroup, { ...args, label: "Filtrer par type", selectionMode: "multiple", defaultSelectedIds: ["client"], children: [_jsx(Tag, { id: "urgent", children: "Urgent" }), _jsx(Tag, { id: "client", children: "Client" }), _jsx(Tag, { id: "interne", children: "Interne" })] })),
    args: { onSelectionChange: fn() },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const client = c.getByRole("row", { name: "Client" });
        const urgent = c.getByRole("row", { name: "Urgent" });
        await expect(client).toHaveAttribute("aria-selected", "true");
        await expect(urgent).toHaveAttribute("aria-selected", "false");
        await expect(sameColor(client, "--selected")).toBe(true);
        await expect(sameColor(urgent, "--field")).toBe(true);
        await expect(client.querySelector("svg")).not.toBeNull();
        await expect(urgent.querySelector("svg")).toBeNull();
        await userEvent.click(urgent);
        await expect(urgent).toHaveAttribute("aria-selected", "true");
        await expect(args.onSelectionChange).toHaveBeenLastCalledWith(["client", "urgent"]);
        // Au clavier : Espace retire « Client » de la sélection.
        await userEvent.keyboard("{ArrowRight}");
        await expect(client).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect(client).toHaveAttribute("aria-selected", "false");
        await expect(args.onSelectionChange).toHaveBeenLastCalledWith(["urgent"]);
    },
};
/** Sélection simple : choisir une étiquette retire la précédente. */
export const SelectionSimple = {
    render: () => (_jsxs(TagGroup, { label: "P\u00E9riode", selectionMode: "single", defaultSelectedIds: ["week"], children: [_jsx(Tag, { id: "day", children: "Aujourd'hui" }), _jsx(Tag, { id: "week", children: "Cette semaine" }), _jsx(Tag, { id: "month", children: "Ce mois-ci" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("row", { name: "Ce mois-ci" }));
        await expect(c.getByRole("row", { name: "Ce mois-ci" })).toHaveAttribute("aria-selected", "true");
        await expect(c.getByRole("row", { name: "Cette semaine" })).toHaveAttribute("aria-selected", "false");
    },
};
/** Étiquette désactivée : opacité 40 %, ni choisie ni retirée, sautée par les flèches. */
export const Desactivee = {
    render: (args) => (_jsxs(TagGroup, { ...args, label: "Filtrer par type", selectionMode: "multiple", children: [_jsx(Tag, { id: "urgent", children: "Urgent" }), _jsx(Tag, { id: "client", isDisabled: true, children: "Client" }), _jsx(Tag, { id: "interne", children: "Interne" })] })),
    args: { onRemove: fn() },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const client = c.getByRole("row", { name: "Client" });
        await expect(client).toHaveAttribute("aria-disabled", "true");
        await expect(getComputedStyle(client).opacity).toBe("0.4");
        await userEvent.click(client);
        await expect(client).not.toHaveAttribute("aria-selected", "true");
        await userEvent.click(c.getByRole("row", { name: "Urgent" }));
        await userEvent.keyboard("{ArrowRight}");
        await expect(c.getByRole("row", { name: "Interne" })).toHaveFocus();
        await expect(c.getByRole("button", { name: "Retirer Client" })).toBeDisabled();
        await expect(args.onRemove).not.toHaveBeenCalled();
    },
};
/** Libellé masqué : il reste le nom du groupe ; l'aide est liée au groupe. */
export const LibelleMasque = {
    render: () => (_jsxs(TagGroup, { label: "\u00C9tiquettes", hideLabel: true, description: "Cliquez sur une \u00E9tiquette pour filtrer.", selectionMode: "single", children: [_jsx(Tag, { id: "a", children: "Ouvert" }), _jsx(Tag, { id: "b", children: "Ferm\u00E9" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const grid = c.getByRole("grid", { name: "Étiquettes" });
        await expect(c.getByText("Étiquettes")).toHaveClass("sr-only");
        await expect(grid).toHaveAccessibleDescription("Cliquez sur une étiquette pour filtrer.");
    },
};
