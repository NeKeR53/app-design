import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { DataGrid, parseTsv } from "./DataGrid";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
const meta = {
    title: "Composants/DataGrid",
    parameters: { layout: "fullscreen" },
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.startsWith("storybook:datagrid"))
                localStorage.removeItem(k);
    },
};
export default meta;
const body = () => within(document.body);
const COLS = [
    { id: "titre", label: "Titre", required: true },
    { id: "ref", label: "Référence", width: 110, readOnly: true },
    {
        id: "priorite",
        label: "Priorité",
        type: "select",
        width: 120,
        options: [
            { id: "haute", label: "Haute" },
            { id: "moyenne", label: "Moyenne" },
            { id: "basse", label: "Basse" },
        ],
    },
    { id: "charge", label: "Charge (j)", type: "number", width: 100 },
    { id: "teste", label: "Testée", type: "checkbox", width: 80 },
];
const ROWS = [
    { id: "e1", ref: "EX-001", titre: "Connexion par carte agent", priorite: "haute", charge: 3, teste: true },
    { id: "e2", ref: "EX-002", titre: "Journal des accès", priorite: "moyenne", charge: 2.5, teste: false },
    { id: "e3", ref: "EX-003", titre: "Export des rapports", priorite: null, charge: null, teste: false },
    { id: "e4", ref: "EX-004", titre: "Mode hors ligne", priorite: "basse", charge: 8, teste: false },
];
/** Applique un lot aux lignes, comme le ferait l'app. */
function apply(rows, changes) {
    return rows.map((r) => {
        const mine = changes.filter((c) => c.rowId === r.id);
        const next = mine.length ? { ...r, ...Object.fromEntries(mine.map((c) => [c.columnId, c.value])) } : r;
        return next.children ? { ...next, children: apply(next.children, changes) } : next;
    });
}
const onChange = fn();
function Demo(props) {
    const { initial, reject, ...rest } = props;
    const [rows, setRows] = useState(initial ?? ROWS);
    return (_jsx("div", { className: "flex h-[360px] flex-col p-4", children: _jsx(DataGrid, { label: "Exigences", columns: COLS, rows: rows, onChange: (changes) => {
                onChange(changes);
                if (reject)
                    return Promise.reject(new Error("refus du service"));
                setRows((r) => apply(r, changes));
            }, ...rest }) }));
}
const cell = (grid, row, col) => within(within(grid).getByRole("row", { name: new RegExp(row) })).getAllByRole("gridcell")[col];
const selectedCount = (grid) => within(grid).getAllByRole("gridcell").filter((c) => c.getAttribute("aria-selected") === "true").length;
export const ParDefaut = { render: () => _jsx(Demo, {}) };
/**
 * Saisie (D-503) : taper remplace la valeur, Entrée enregistre et descend, Tab enregistre et passe à droite,
 * Échap annule ; F2 ou le double-clic gardent la valeur.
 */
export const Saisie = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid", { name: "Exigences" });
        await userEvent.click(cell(grid, "Journal des accès", 0));
        await userEvent.keyboard("Traces{Enter}");
        await expect(onChange).toHaveBeenLastCalledWith([{ rowId: "e2", columnId: "titre", value: "Traces", previous: "Journal des accès" }]);
        await expect(cell(grid, "Export des rapports", 0)).toHaveFocus();
        // Échap annule.
        await userEvent.keyboard("Oubli{Escape}");
        await expect(cell(grid, "Export des rapports", 0)).toHaveTextContent("Export des rapports");
        await expect(onChange).toHaveBeenCalledTimes(1);
        // F2 garde la valeur ; Tab passe à droite.
        await userEvent.keyboard("{F2} CSV{Tab}");
        await expect(onChange).toHaveBeenLastCalledWith([{ rowId: "e3", columnId: "titre", value: "Export des rapports CSV", previous: "Export des rapports" }]);
        await expect(cell(grid, "Export des rapports CSV", 1)).toHaveFocus();
        // Nombre : la virgule décimale est admise.
        await userEvent.dblClick(cell(grid, "Mode hors ligne", 3));
        await userEvent.keyboard("{Control>}a{/Control}7,5{Enter}");
        await expect(onChange).toHaveBeenLastCalledWith([{ rowId: "e4", columnId: "charge", value: 7.5, previous: 8 }]);
    },
};
/** Liste de choix : Entrée ouvre le menu sous la case, le choix enregistre. */
export const Choix = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Export des rapports", 2));
        await userEvent.keyboard("{Enter}");
        await userEvent.click(await waitFor(() => body().getByRole("menuitemradio", { name: "Haute" })));
        await expect(onChange).toHaveBeenLastCalledWith([{ rowId: "e3", columnId: "priorite", value: "haute", previous: null }]);
        await waitFor(() => expect(cell(grid, "Export des rapports", 2)).toHaveTextContent("Haute"));
    },
};
/**
 * Plage et presse-papiers (D-504) : Maj+flèches étendent la plage ; le collage d'un bloc part du coin de la plage,
 * un seul texte remplit toute la plage ; les cases en lecture seule sont sautées et signalées.
 */
export const PlageEtCollage = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Connexion par carte agent", 3));
        await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
        await expect(selectedCount(grid)).toBe(3);
        await userEvent.paste("4");
        await expect(onChange).toHaveBeenCalledTimes(1);
        await expect(onChange.mock.calls[0][0]).toHaveLength(3);
        await waitFor(() => expect(cell(grid, "Export des rapports", 3)).toHaveTextContent("4"));
        // Bloc de 2 × 2 collé sur la colonne Référence (lecture seule) : 2 cases sautées.
        await userEvent.click(cell(grid, "Connexion par carte agent", 0));
        await userEvent.paste("Badge\tEX-9\nTraçabilité\tEX-10");
        await expect(onChange).toHaveBeenLastCalledWith([
            { rowId: "e1", columnId: "titre", value: "Badge", previous: "Connexion par carte agent" },
            { rowId: "e2", columnId: "titre", value: "Traçabilité", previous: "Journal des accès" },
        ]);
        await expect(within(canvasElement).getByRole("status")).toHaveTextContent("2 cases ignorées");
        await expect(selectedCount(grid)).toBe(4);
    },
};
/** Copie : la plage part en TSV, cases à cocher en VRAI et FAUX, choix par leur libellé. */
export const Copie = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Connexion par carte agent", 2));
        await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowRight}{ArrowDown}{/Shift}");
        // La plage n'est pas une sélection du document : `userEvent.copy()` ne copierait rien. On envoie l'événement.
        const data = new DataTransfer();
        document.activeElement.dispatchEvent(new ClipboardEvent("copy", { bubbles: true, cancelable: true, clipboardData: data }));
        await expect(data.getData("text/plain")).toBe("Haute\t3\tVRAI\nMoyenne\t2,5\tFAUX");
        await expect(parseTsv('a\t"b\tc"\n"d""e"\t\n')).toEqual([
            ["a", "b\tc"],
            ['d"e', ""],
        ]);
    },
};
/** Cases à cocher (D-505) : clic ou Espace basculent ; Espace sur une plage, en un seul lot ; Ctrl+Z l'annule (D-507). */
export const CasesACocher = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(within(cell(grid, "Journal des accès", 4)).getByRole("checkbox"));
        await expect(within(cell(grid, "Journal des accès", 4)).getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
        await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}{ }");
        await expect(onChange).toHaveBeenCalledTimes(2);
        await expect(onChange.mock.calls[1][0]).toHaveLength(2);
        await waitFor(() => expect(within(grid).getAllByRole("checkbox", { checked: true })).toHaveLength(4));
        await userEvent.keyboard("{Control>}z{/Control}");
        await waitFor(() => expect(within(grid).getAllByRole("checkbox", { checked: true })).toHaveLength(2));
        await userEvent.keyboard("{Control>}y{/Control}");
        await waitFor(() => expect(within(grid).getAllByRole("checkbox", { checked: true })).toHaveLength(4));
    },
};
/** Effacer : Suppr vide la plage ; une colonne obligatoire garde sa valeur, et le dit. */
export const Effacer = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Connexion par carte agent", 0));
        await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}{Delete}");
        await expect(onChange).toHaveBeenLastCalledWith([
            { rowId: "e1", columnId: "priorite", value: null, previous: "haute" },
            { rowId: "e1", columnId: "charge", value: null, previous: 3 },
        ]);
        await expect(within(canvasElement).getByRole("status")).toHaveTextContent("2 cases ignorées");
    },
};
/** Valeur refusée : le message s'affiche sous la grille, la case reste en saisie. */
export const ValeurRefusee = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, { validate: (v, _r, col) => (col === "charge" && typeof v === "number" && v < 0 ? "La charge est positive." : undefined) }),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Journal des accès", 3));
        await userEvent.keyboard("-2{Enter}");
        await expect(within(canvasElement).getByRole("alert")).toHaveTextContent("La charge est positive.");
        await expect(within(grid).getByRole("textbox", { name: "Charge (j)" })).toHaveAttribute("aria-invalid", "true");
        await userEvent.keyboard("{Backspace}{Backspace}abc{Enter}");
        await expect(within(canvasElement).getByRole("alert")).toHaveTextContent("Saisissez un nombre.");
        await userEvent.keyboard("{Escape}");
        await expect(onChange).not.toHaveBeenCalled();
    },
};
/** Enregistrement refusé par l'app (D-507) : la valeur d'avant revient, avec un message. */
export const EnregistrementRefuse = {
    beforeEach: () => onChange.mockClear(),
    render: () => _jsx(Demo, { reject: true }),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Mode hors ligne", 0));
        await userEvent.keyboard("Synchronisation{Enter}");
        await waitFor(() => expect(within(canvasElement).getByRole("status")).toHaveTextContent("La modification n'a pas été enregistrée."));
        await expect(cell(grid, "Mode hors ligne", 0)).toBeInTheDocument();
    },
};
const TREE = [
    {
        id: "p1",
        ref: "EX-100",
        titre: "Sécurité",
        priorite: "haute",
        charge: 10,
        teste: false,
        children: [
            { id: "p1a", ref: "EX-101", titre: "Chiffrement au repos", priorite: "haute", charge: 4, teste: true },
            { id: "p1b", ref: "EX-102", titre: "Rotation des clés", priorite: "moyenne", charge: 6, teste: false },
        ],
    },
    { id: "p2", ref: "EX-200", titre: "Exploitation", priorite: "basse", charge: 5, teste: false, hasChildren: true },
];
const loadKids = fn(async () => [{ id: "p2a", ref: "EX-201", titre: "Sauvegardes", priorite: "moyenne", charge: 2, teste: false }]);
/** Lignes enfants (D-506) : chevron dans la première colonne, Espace y déplie, enfants chargés au premier dépliage. */
export const LignesEnfants = {
    render: () => _jsx(Demo, { initial: TREE, loadChildren: loadKids }),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("treegrid");
        const parent = within(grid).getByRole("row", { name: /Sécurité/ });
        await expect(parent).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(cell(grid, "Sécurité", 0));
        await userEvent.keyboard("{ }");
        await expect(parent).toHaveAttribute("aria-expanded", "true");
        await expect(within(grid).getByRole("row", { name: /Rotation des clés/ })).toHaveAttribute("aria-level", "2");
        await userEvent.click(cell(grid, "Exploitation", 0));
        await userEvent.keyboard("{ }");
        await waitFor(() => expect(within(grid).getByRole("row", { name: /Sauvegardes/ })).toBeInTheDocument());
        await expect(loadKids).toHaveBeenCalledTimes(1);
    },
};
const onArchive = fn();
/** Menu de la plage : clic droit ou Maj+F10 ; Copier, Couper, Coller, Effacer, puis les entrées de l'app. */
export const MenuDeLaPlage = {
    render: () => _jsx(Demo, { rangeMenu: (range) => _jsx(DropdownMenu.Item, { label: `Archiver ${range.rows.length} exigence(s)`, onAction: () => onArchive(range) }) }),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        await userEvent.click(cell(grid, "Connexion par carte agent", 0));
        await userEvent.keyboard("{Shift>}{ArrowDown}{F10}{/Shift}");
        const menu = await waitFor(() => body().getByRole("menu"));
        for (const name of ["Copier", "Couper", "Coller", "Effacer"])
            await expect(within(menu).getByRole("menuitem", { name: new RegExp(name) })).toBeInTheDocument();
        await userEvent.click(within(menu).getByRole("menuitem", { name: "Archiver 2 exigence(s)" }));
        await expect(onArchive).toHaveBeenCalledWith({ rows: [ROWS[0], ROWS[1]], columnIds: ["titre"] });
    },
};
/** Groupes et densité compacte. */
export const GroupesCompacts = {
    render: () => _jsx(Demo, { density: "compact", groupBy: (r) => (r.priorite === "haute" ? "Prioritaires" : "Autres") }),
    play: async ({ canvasElement }) => {
        const grid = within(canvasElement).getByRole("grid");
        const group = within(grid).getByRole("row", { name: /Prioritaires/ });
        await userEvent.click(within(group).getByRole("gridcell"));
        await expect(group).toHaveAttribute("aria-expanded", "false");
        await expect(within(grid).queryByRole("row", { name: /Connexion par carte agent/ })).toBeNull();
    },
};
