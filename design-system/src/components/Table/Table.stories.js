import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Table } from "./Table";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { BadgeDot } from "../Badge/Badge";
import { MoreHorizontal } from "../../icons";
import { Doc } from "../../../.storybook/story-icons";
const meta = {
    title: "Composants/Table",
    parameters: { layout: "fullscreen" },
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.startsWith("storybook:table"))
                localStorage.removeItem(k);
    },
};
export default meta;
const body = () => within(document.body);
/** Appui long au doigt : `pointerdown` tactile, 600 ms d'attente, puis `pointerup` (D-007). */
async function longPress(el) {
    const r = el.getBoundingClientRect();
    const init = { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, clientX: r.left + 10, clientY: r.top + r.height / 2 };
    el.dispatchEvent(new PointerEvent("pointerdown", { ...init, buttons: 1 }));
    await new Promise((done) => setTimeout(done, 600));
    el.dispatchEvent(new PointerEvent("pointerup", init));
}
const ROWS = [
    ["Rapport trimestriel des ventes de la région Sud-Ouest et analyse des écarts", "Camille Martin", "2026-11-21", 4200],
    ["Budget 2027", "Louis Bernard", "2026-11-20", 860],
    ["Compte rendu de la réunion d'équipe", "", "2026-11-18", 120],
    ["Contrat cadre fournisseur", "Camille Martin", "2026-11-12", 1530],
    ["Remboursement de repas client", "Hugo Petit", "2026-11-03", 340],
].map(([name, owner, date, size], i) => ({ id: `r${i}`, name: name, owner: owner, date: date, size: size }));
const COLS = [
    { id: "name", label: "Nom", sortable: true },
    { id: "owner", label: "Responsable", width: 160, sortable: true },
    { id: "date", label: "Modifié le", width: 120, sortable: true },
    { id: "size", label: "Taille", width: 96, align: "end", sortable: true },
];
const onOpen = fn();
function Demo(props) {
    const [sort, setSort] = useState({ column: "date", direction: "descending" });
    const [sel, setSel] = useState(new Set());
    const rows = useMemo(() => {
        const r = [...(props.rows ?? ROWS)];
        const c = sort.column;
        r.sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (sort.direction === "ascending" ? 1 : -1));
        return r;
    }, [sort, props.rows]);
    return (_jsxs("div", { className: "flex h-[420px] flex-col p-4", children: [_jsx("output", { "data-testid": "sel", className: "mb-2 text-sm text-fg-3", children: [...sel].join(",") }), _jsx(Table, { label: "Documents", columns: COLS, rows: rows, rowIcon: () => _jsx(Doc, {}), renderCell: (r, c) => (c === "size" ? `${r.size >= 1000 ? (r.size / 1000).toFixed(1).replace(".", ",") + " Mo" : r.size + " Ko"}` : String(r[c])), selectionMode: "multiple", onSelectionChange: setSel, sortDescriptor: sort, onSortChange: setSort, onAction: onOpen, rowActions: () => [{ icon: _jsx(MoreHorizontal, {}), label: "Plus d'actions", menu: _jsxs(_Fragment, { children: [_jsx(DropdownMenu.Item, { label: "Renommer" }), _jsx(DropdownMenu.Item, { label: "Supprimer", danger: true })] }) }], ...(props.isLoading ? { isLoading: true } : {}), ...(props.hasError ? { hasError: true, onRetry: () => { } } : {}), ...(props.terms ? { searchTerms: props.terms, onClearSearch: () => { } } : {}) })] }));
}
export const ParDefaut = { render: () => _jsx(Demo, {}) };
export const PremierChargement = { render: () => _jsx(Demo, { isLoading: true, rows: [] }) };
export const Rechargement = { render: () => _jsx(Demo, { isLoading: true, terms: ["remb"] }) };
export const ErreurRechargement = { render: () => _jsx(Demo, { hasError: true }) };
export const AucunResultat = { render: () => _jsx(Demo, { rows: [], terms: ["zzz", "hugo"] }) };
/** Clic : sélection ; double-clic ou Entrée : ouverture (layout-rules, D-021). */
export const Selection = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("row", { name: /Budget 2027/ });
        await userEvent.click(row);
        await expect(row).toHaveAttribute("aria-selected", "true");
        await userEvent.dblClick(row);
        await expect(onOpen).toHaveBeenCalled();
    },
};
/** Tri par en-tête, avec flèche ; mémorisé (D-007). */
export const Tri = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const col = c.getByRole("columnheader", { name: /Nom/ });
        await userEvent.click(col);
        await expect(col).toHaveAttribute("aria-sort", "ascending");
        await expect(c.getAllByRole("row")[1]).toHaveTextContent("Budget 2027");
        await expect(localStorage.getItem("storybook:table:Documents:sort")).toContain("name");
    },
};
/** Cases au survol ; toutes visibles dès que plusieurs lignes sont cochées (D-065). */
export const SelectionMultiple = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("checkbox", { name: "Tout sélectionner" }));
        await waitFor(() => expect(within(canvasElement).getByTestId("sel").textContent?.split(",")).toHaveLength(ROWS.length));
    },
};
/** Clic droit sur une ligne : le menu « … » (D-066). */
export const ActionsDeLigne = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const cell = within(c.getByRole("row", { name: /Budget 2027/ })).getAllByRole("rowheader")[0];
        cell.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
        await waitFor(() => expect(body().getByRole("menuitem", { name: "Renommer" })).toBeVisible());
        await userEvent.keyboard("{Escape}");
    },
};
/** Les actions de ligne sont nommées avec la ligne ; Maj+F10 ouvre le menu « … » (Table.spec.md). */
export const ActionsAuClavier = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("row", { name: /Budget 2027/ });
        await userEvent.click(within(row).getAllByRole("rowheader")[0]);
        await expect(within(row).getByRole("button", { name: "Plus d'actions pour Budget 2027" })).toBeVisible();
        await userEvent.keyboard("{Shift>}{F10}{/Shift}");
        await waitFor(() => expect(body().getByRole("menuitem", { name: "Renommer" })).toBeVisible());
        await userEvent.keyboard("{Escape}");
    },
};
/** Sans sélection, les actions suivent la même règle : visibles au survol et au focus clavier de la ligne (D-066, D-462). */
const onRestore = fn();
export const ActionsSansSelection = {
    render: () => (_jsx("div", { className: "p-4", children: _jsx(Table, { label: "Sauvegardes", selectionMode: "none", columns: [{ id: "name", label: "Nom" }, { id: "date", label: "Date", width: 120 }], rows: ROWS.slice(0, 3), renderCell: (row, col) => (col === "name" ? row.name : row.date), rowActions: (row) => [{ icon: _jsx(Doc, {}), label: "Restaurer", onPress: () => onRestore(row.id) }] }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        onRestore.mockClear();
        const row = c.getByRole("row", { name: /Budget 2027/ });
        const action = () => row.querySelector('[aria-label="Restaurer Budget 2027"]');
        await expect(action()).not.toBeVisible();
        // Clavier : Tab va à la première ligne, les flèches atteignent le bouton, Entrée l'active.
        document.activeElement?.blur();
        await userEvent.tab();
        const first = c.getByRole("row", { name: /Rapport trimestriel/ });
        for (let i = 0; i < 6 && !first.contains(document.activeElement); i += 1)
            await userEvent.keyboard("{ArrowDown}");
        const restore = first.querySelector('[aria-label^="Restaurer Rapport"]');
        for (let i = 0; i < 5 && document.activeElement !== restore; i += 1)
            await userEvent.keyboard("{ArrowRight}");
        await expect(restore).toHaveFocus();
        await expect(restore).toBeVisible();
        await userEvent.keyboard("{Enter}");
        await expect(onRestore).toHaveBeenLastCalledWith("r0");
    },
};
/** Tactile : un appui long ouvre le menu « … » de la ligne, sans l'ouvrir (D-066, D-007). */
export const AppuiLong = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        onOpen.mockClear();
        await longPress(within(c.getByRole("row", { name: /Budget 2027/ })).getAllByRole("rowheader")[0]);
        await waitFor(() => expect(body().getByRole("menuitem", { name: "Renommer" })).toBeVisible());
        await new Promise((done) => setTimeout(done, 150));
        await expect(onOpen).not.toHaveBeenCalled();
        await userEvent.keyboard("{Escape}");
    },
};
/** États des résultats (D-084 à D-087). */
export const EtatsDesResultats = {
    render: () => (_jsxs("div", { children: [_jsx("div", { "data-testid": "a", children: _jsx(Demo, { isLoading: true, rows: [] }) }), _jsx("div", { "data-testid": "b", children: _jsx(Demo, { isLoading: true, terms: ["remb"] }) }), _jsx("div", { "data-testid": "c", children: _jsx(Demo, { hasError: true }) }), _jsx("div", { "data-testid": "d", children: _jsx(Demo, { rows: [], terms: ["zzz"] }) })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(within(c.getByTestId("a")).queryAllByRole("row")).toHaveLength(2);
        await expect(within(c.getByTestId("b")).getByRole("progressbar")).toBeInTheDocument();
        await expect(within(c.getByTestId("b")).getAllByText("Remb")[0].tagName).toBe("B");
        await expect(within(c.getByTestId("c")).getByRole("alert")).toHaveTextContent("Résultats non mis à jour");
        await expect(within(c.getByTestId("d")).getByText(/Aucun résultat pour/)).toHaveTextContent("« zzz »");
    },
};
/** Largeur mémorisée et double-clic : largeur par défaut (D-067).
 * Le glisser est vérifié à la vraie souris dans Storybook : la souris simulée des tests ne le déclenche pas. */
export const Redimension = {
    beforeEach: () => {
        localStorage.setItem("storybook:table:Documents:widths", JSON.stringify({ owner: 260 }));
    },
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const col = c.getByRole("columnheader", { name: /Responsable/ });
        await waitFor(() => expect(Math.round(col.getBoundingClientRect().width)).toBe(260));
        await userEvent.dblClick(col.querySelector(".cursor-col-resize"));
        await waitFor(() => expect(Math.round(c.getByRole("columnheader", { name: /Responsable/ }).getBoundingClientRect().width)).toBe(160));
    },
};
const VARS = [
    ["Paiements", "API_KEY", "", "danger", "il y a 2 h"],
    ["Paiements", "WEBHOOK_SECRET", "whsec-…9a", "success", "hier"],
    ["Courriels", "SMTP_HOST", "smtp.exemple.fr", "success", "3 nov."],
    ["Paiements", "TIMEOUT_MS", "3000", "success", "12 nov."],
    ["Archives", "LEGACY_URL", "https://ancien.exemple.fr/api/v1", "warning", "2 sept."],
].map(([service, name, value, state, modified], i) => ({ id: `v${i}`, service: service, name: name, value: value, state: state, modified: modified, path: `config/${service.toLowerCase()}.env` }));
const VAR_COLS = [
    { id: "name", label: "Nom" },
    { id: "value", label: "Valeur", width: 180 },
    { id: "state", label: "État", width: 48 },
    { id: "modified", label: "Dernière modification", width: 96 },
];
const STATE_LABEL = { success: "Défini", danger: "Manquant", warning: "Obsolète" };
function Dense(props) {
    const [sel, setSel] = useState(new Set());
    return (_jsxs("div", { className: "flex h-[420px] flex-col p-4", children: [_jsx("output", { "data-testid": "sel", className: "mb-2 text-sm text-fg-3", children: [...sel].join(",") }), _jsx(Table, { label: "Variables", columns: VAR_COLS, rows: VARS, 
                // Un état se dit par une pastille dans la case, pas par un fond (D-276).
                renderCell: (r, c) => (c === "state" ? _jsx(BadgeDot, { tone: r.state, label: STATE_LABEL[r.state] }) : String(r[c])), selectionMode: "multiple", onSelectionChange: setSel, onAction: onOpen, ...(props.density ? { density: props.density } : {}), ...(props.group ? { groupBy: (r) => r.service } : {}), ...(props.collapsed ? { defaultCollapsedGroups: props.collapsed } : {}), ...(props.double || props.inline ? { rowDescription: (r) => r.path } : {}), ...(props.inline ? { rowDescriptionPlacement: "inline" } : {}) })] }));
}
const height = (el) => Math.round(el.getBoundingClientRect().height);
/** Densité compacte : lignes de 25 px, en-tête de 28 px (D-271). */
export const Compacte = {
    render: () => _jsx(Dense, { density: "compact" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(height(c.getByRole("columnheader", { name: /Nom/ }))).toBe(28);
        await expect(height(within(c.getByRole("row", { name: /SMTP_HOST/ })).getByRole("rowheader"))).toBe(25);
    },
};
/** Sans `density`, la ligne reste à `--row-h` (D-063) : rien ne change par défaut. */
export const DensiteParDefaut = {
    render: () => _jsx(Dense, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const rowH = parseFloat(getComputedStyle(canvasElement).getPropertyValue("--row-h"));
        await expect(height(within(c.getByRole("row", { name: /SMTP_HOST/ })).getByRole("rowheader"))).toBe(Math.round(rowH));
    },
};
/** Lignes de groupe : ordre de première apparition, clic, Entrée et Espace replient ; état mémorisé ; jamais sélectionnées (D-272). */
export const Groupes = {
    render: () => _jsx(Dense, { density: "compact", group: true, collapsed: ["Archives"] }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const rows = () => c.getAllByRole("row").map((r) => r.textContent);
        await expect(rows()[1]).toContain("Paiements· 3 lignes");
        await expect(rows()[2]).toContain("API_KEY");
        await expect(rows()[4]).toContain("TIMEOUT_MS");
        await expect(rows()[5]).toContain("Courriels· 1 ligne");
        // Groupe replié au départ : sa ligne de titre reste.
        await expect(c.queryByRole("row", { name: /LEGACY_URL/ })).toBeNull();
        const archives = c.getAllByRole("row").find((r) => r.dataset.group === "Archives");
        await expect(archives).toHaveAttribute("aria-expanded", "false");
        // Clic : déplie.
        await userEvent.click(archives);
        await waitFor(() => expect(c.getByRole("row", { name: /LEGACY_URL/ })).toBeInTheDocument());
        await expect(localStorage.getItem("storybook:table:Variables:collapsed")).toBe("[]");
        // Entrée puis Espace sur la ligne de groupe : replie puis déplie.
        const paiements = () => c.getAllByRole("row").find((r) => r.dataset.group === "Paiements");
        paiements().focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(c.queryByRole("row", { name: /API_KEY/ })).toBeNull());
        await expect(paiements()).toHaveAttribute("aria-expanded", "false");
        paiements().focus();
        await userEvent.keyboard(" ");
        await waitFor(() => expect(c.getByRole("row", { name: /API_KEY/ })).toBeInTheDocument());
        // Une ligne de groupe ne se sélectionne pas et ne s'ouvre pas ; « Tout sélectionner » ne coche que des lignes.
        await expect(paiements()).not.toHaveAttribute("aria-selected", "true");
        await expect(onOpen).not.toHaveBeenCalledWith(expect.stringContaining("group:"));
        await userEvent.click(c.getByRole("checkbox", { name: "Tout sélectionner" }));
        await waitFor(() => expect(c.getByTestId("sel").textContent).toBe(VARS.map((v) => v.id).join(",")));
    },
};
/** Groupes repliés contrôlés : « Tout replier / Tout déplier » de l'app replie tous les groupes ; un clic sur une ligne de groupe le signale (D-554). */
function GroupesControlesDemo() {
    const groups = [...new Set(VARS.map((v) => v.service))];
    const [collapsed, setCollapsed] = useState([]);
    const anyOpen = groups.some((g) => !collapsed.includes(g));
    return (_jsxs("div", { className: "flex h-[420px] flex-col gap-2 p-4", children: [_jsx("button", { type: "button", className: "self-start text-sm", onClick: () => setCollapsed(anyOpen ? groups : []), children: anyOpen ? "Tout replier" : "Tout déplier" }), _jsx(Table, { label: "Variables", columns: VAR_COLS, rows: VARS, renderCell: (r, c) => String(r[c]), density: "compact", groupBy: (r) => r.service, collapsedGroups: collapsed, onCollapsedGroupsChange: setCollapsed, storageId: "storybook:table:groupes-controles" })] }));
}
export const GroupesControles = {
    render: () => _jsx(GroupesControlesDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Tout replier" }));
        await waitFor(() => expect(c.queryByRole("row", { name: /API_KEY/ })).toBeNull());
        await expect(c.getByRole("button", { name: "Tout déplier" })).toBeVisible();
        const paiements = c.getAllByRole("row").find((r) => r.dataset.group === "Paiements");
        await userEvent.click(paiements);
        await waitFor(() => expect(c.getByRole("row", { name: /API_KEY/ })).toBeInTheDocument());
        await expect(c.getByRole("button", { name: "Tout replier" })).toBeVisible();
    },
};
/** Lignes doubles : précision sous le nom, hauteur `--row-h` + 12 px (D-273). */
export const LignesDoubles = {
    render: () => _jsx(Dense, { double: true }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const rowH = parseFloat(getComputedStyle(canvasElement).getPropertyValue("--row-h"));
        const row = c.getByRole("row", { name: /SMTP_HOST/ });
        await expect(row).toHaveTextContent("config/courriels.env");
        await expect(height(within(row).getByRole("rowheader"))).toBe(Math.round(rowH + 12));
    },
};
/** Précision sur la même ligne (D-500) : après le nom, en `--fg-3` ; les lignes restent simples. */
export const PrecisionEnLigne = {
    render: () => _jsx(Dense, { density: "compact", inline: true }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("row", { name: /SMTP_HOST/ });
        await expect(row).toHaveTextContent("config/courriels.env");
        await expect(height(within(row).getByRole("rowheader"))).toBe(25);
        const name = within(row).getByText("SMTP_HOST");
        const path = within(row).getByText("config/courriels.env");
        await expect(path.getBoundingClientRect().left).toBeGreaterThan(name.getBoundingClientRect().right);
    },
};
/** Une largeur déclarée sous 80 px est respectée (D-274). */
export const LargeurEtroite = {
    render: () => _jsx(Dense, { density: "compact" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(Math.round(c.getByRole("columnheader", { name: /État/ }).getBoundingClientRect().width)).toBe(48));
    },
};
/** En-tête coupé par « … » : libellé complet en info-bulle, au survol après 500 ms (D-275). */
export const EnTeteCoupe = {
    render: () => _jsx(Dense, { density: "compact" }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const header = c.getByRole("columnheader", { name: /Dernière modification/ });
        const label = within(header).getByText("Dernière modification");
        await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
        await userEvent.hover(header);
        await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Dernière modification"), { timeout: 2000 });
        await userEvent.unhover(header);
    },
};
/** Un `BadgeDot` dans une case n'ajoute pas d'arrêt de tabulation : un seul pour la grille ; les flèches l'atteignent avec sa case, info-bulle comprise. */
export const PointDansLaGrille = {
    render: () => (_jsxs(_Fragment, { children: [_jsx(Dense, {}), _jsx("button", { type: "button", children: "Apr\u00E8s le tableau" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const dots = c.getAllByRole("img");
        await expect(dots).toHaveLength(VARS.length);
        for (const d of dots)
            await expect(d).toHaveAttribute("tabindex", "-1");
        // Tab entre dans la grille, puis en sort d'un coup : aucun arrêt par point.
        const row = c.getByRole("row", { name: /SMTP_HOST/ });
        await expect(within(row).getByRole("img")).toHaveAccessibleName("Défini");
        await userEvent.click(within(row).getByRole("rowheader"));
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "Après le tableau" })).toHaveFocus();
        // Flèches : la case « État » donne le focus au point, qui montre son nom.
        await userEvent.click(within(row).getByRole("rowheader"));
        await userEvent.keyboard("{ArrowRight}{ArrowRight}");
        await waitFor(() => expect(within(row).getByRole("img", { name: "Défini" })).toHaveFocus());
        await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Défini"));
    },
};
/** Tri à trois états (`allowsUnsort`) : croissant, décroissant, puis ordre d'origine ; `aria-sort` suit ; l'état est mémorisé (D-347, D-007). */
export const TriTroisEtats = {
    render: () => {
        const [n, setN] = useState(0);
        return (_jsxs("div", { className: "flex h-[360px] flex-col p-4", children: [_jsx("button", { type: "button", onClick: () => setN(n + 1), children: "Rouvrir" }), _jsx(TriTroisEtatsDemo, {}, n)] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const names = () => c.getAllByRole("rowheader").map((r) => r.textContent);
        const original = names();
        const header = () => c.getByRole("columnheader", { name: /Taille/ });
        await userEvent.click(header());
        await waitFor(() => expect(header()).toHaveAttribute("aria-sort", "ascending"));
        await expect(names()[0]).toMatch(/Compte rendu/);
        await userEvent.click(header());
        await waitFor(() => expect(header()).toHaveAttribute("aria-sort", "descending"));
        await expect(names()[0]).toMatch(/Rapport trimestriel/);
        await userEvent.click(header());
        await waitFor(() => expect(header()).not.toHaveAttribute("aria-sort", "ascending"));
        await expect(header()).not.toHaveAttribute("aria-sort", "descending");
        await expect(names()).toEqual(original);
        // Mémorisé : un tri choisi revient à la réouverture ; l'ordre d'origine aussi.
        await userEvent.click(header());
        await userEvent.click(c.getByRole("button", { name: "Rouvrir" }));
        await waitFor(() => expect(header()).toHaveAttribute("aria-sort", "ascending"));
    },
};
function TriTroisEtatsDemo() {
    const [sort, setSort] = useState(null);
    const rows = useMemo(() => {
        if (!sort)
            return ROWS;
        const c = sort.column;
        return [...ROWS].sort((a, b) => (a[c] > b[c] ? 1 : a[c] < b[c] ? -1 : 0) * (sort.direction === "ascending" ? 1 : -1));
    }, [sort]);
    return _jsx(Table, { label: "Documents tri\u00E9s", storageId: "tri3", columns: COLS, rows: rows, allowsUnsort: true, onSortChange: setSort });
}
/** `hiddenColumns` masque des colonnes ; la première et celles marquées `required` restent (D-346). */
export const ColonnesMasquees = {
    render: () => (_jsx("div", { className: "flex h-[300px] flex-col p-4", children: _jsx(Table, { label: "Documents", columns: COLS.map((c) => (c.id === "size" ? { ...c, required: true } : c)), rows: ROWS, hiddenColumns: ["name", "owner", "size"] }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const heads = c.getAllByRole("columnheader").map((h) => h.textContent);
        await expect(heads).toEqual(["Nom", "Modifié le", "Taille"]);
    },
};
const MATRICE = [
    { id: "api", nom: "portail-api-1", dev: "2.4.1", prod: "2.4.1" },
    { id: "web", nom: "portail-web-1", dev: "2.4.1", prod: "2.4.0" },
    { id: "batch", nom: "batch-1", dev: "1.2.0" },
];
const onLogs = fn();
function Matrice() {
    return (_jsx("div", { className: "flex h-[260px] flex-col p-4", children: _jsx(Table, { label: "Usine", density: "compact", selectionMode: "none", columns: [{ id: "nom", label: "Conteneur" }, { id: "dev", label: "Développement", width: 150 }, { id: "prod", label: "Production", width: 150 }], rows: MATRICE, renderCell: (row, col) => {
                if (col === "nom")
                    return row.nom;
                const v = row[col];
                return v ? (_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(BadgeDot, { tone: v === "2.4.0" ? "warning" : "success", label: v === "2.4.0" ? "Version différente" : "Sain" }), v] })) : undefined;
            }, cellTone: (row, col) => (row[col] === "2.4.0" ? "warning" : undefined), cellMenu: (row, col) => {
                const v = row[col];
                if (!v)
                    return undefined;
                const env = col === "dev" ? "Développement" : "Production";
                return {
                    label: `Actions pour ${row.nom} dans ${env}`,
                    title: `${row.nom} · ${env}`,
                    items: (_jsxs(_Fragment, { children: [_jsx(DropdownMenu.Item, { label: "Voir les logs", icon: _jsx(Doc, {}), onAction: () => onLogs(row.id, col) }), _jsx(DropdownMenu.Item, { label: "Ouvrir une console", onAction: () => undefined })] })),
                };
            } }) }));
}
export const MenuDeCase = {
    render: () => _jsx(Matrice, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("row", { name: /portail-web-1/ });
        // Une case avec un objet est un bouton ; une case vide reste simple.
        const cases = within(row).getAllByRole("button");
        await expect(cases).toHaveLength(2);
        await expect(cases[1]).toHaveAttribute("aria-haspopup", "menu");
        // Case en écart : fond et trait de son ton ; la case saine reste sans fond (D-440).
        await expect(getComputedStyle(cases[1]).backgroundColor).not.toBe(getComputedStyle(cases[0]).backgroundColor);
        await expect(within(c.getByRole("row", { name: /batch-1/ })).getAllByRole("button")).toHaveLength(1);
        // Clic : le menu s'ouvre avec son titre ; l'action part avec la bonne case.
        await userEvent.click(cases[1]);
        await waitFor(() => expect(body().getByRole("menu", { name: "Actions pour portail-web-1 dans Production" })).toBeVisible());
        await expect(cases[1]).toHaveAttribute("aria-expanded", "true");
        await userEvent.click(body().getByRole("menuitem", { name: "Voir les logs" }));
        await expect(onLogs).toHaveBeenCalledWith("web", "prod");
        // Clavier : Entrée ouvre, Échap ferme et rend le focus à la case.
        cases[0].focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(body().getByRole("menu", { name: "Actions pour portail-web-1 dans Développement" })).toBeVisible());
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(cases[0]).toHaveFocus());
        await expect(cases[0]).toHaveAttribute("aria-expanded", "false");
    },
};
/** Volume (D-474) : 2 000 lignes groupées, une colonne en matrice. Seules les lignes visibles existent dans la page. */
const VOLUME_COLS = [
    { id: "name", label: "Variable" },
    { id: "prod", label: "PROD", width: 72 },
    { id: "rec", label: "REC", width: 72 },
    { id: "owner", label: "Responsable", width: 160 },
];
const VOLUME = Array.from({ length: 2000 }, (_, i) => ({
    id: `v${i}`,
    name: `VARIABLE_${String(i).padStart(4, "0")}`,
    prod: i % 7 === 0 ? "Absente" : "Présente",
    rec: i % 11 === 0 ? "Absente" : "Présente",
    owner: ["Camille Martin", "Louis Bernard", "Hugo Petit"][i % 3],
    group: `Produit ${Math.floor(i / 50) + 1} › composant`,
}));
export const Volume = {
    render: () => (_jsx("div", { style: { height: "100vh", display: "flex", flexDirection: "column" }, children: _jsx(Table, { label: "Variables", columns: VOLUME_COLS, rows: VOLUME, groupBy: (row) => row.group, storageId: "storybook:table:volume" }) })),
    play: async ({ canvasElement }) => {
        const rows = canvasElement.querySelectorAll('[role="row"]').length;
        // Moins de 100 lignes rendues sur 2 040 (lignes et groupes) : la page reste légère.
        await expect(rows).toBeLessThan(100);
        await expect(rows).toBeGreaterThan(5);
    },
};
/** Volume dans une page qui défile (D-474) : en-tête de page puis tableau, comme les pages de OneApp. */
export const VolumeDansUnePage = {
    render: () => (_jsxs("div", { style: { height: "100vh", overflow: "auto", padding: "0 24px" }, children: [_jsx("h2", { style: { margin: "16px 0" }, children: "Secrets par environnement" }), _jsx("p", { style: { margin: "0 0 16px" }, children: "2 000 variables affich\u00E9es" }), _jsx(Table, { label: "Variables", columns: VOLUME_COLS, rows: VOLUME, groupBy: (row) => row.group, storageId: "storybook:table:volume-page" })] })),
    play: async ({ canvasElement }) => {
        await expect(canvasElement.querySelectorAll('[role="row"]').length).toBeLessThan(100);
    },
};
/** Colonnes qui grandissent (D-477) : une matrice dont les environnements se partagent la largeur. */
const MATRIX_COLS = [
    { id: "name", label: "Composant · conteneur", width: 260 },
    { id: "prod", label: "Production", width: 120, grow: true },
    { id: "rec", label: "Recette", width: 120, grow: true },
    { id: "dev", label: "Développement", width: 120, grow: true },
];
const MATRIX_ROWS = ["api", "web", "worker", "batch"].map((name, i) => ({ id: `m${i}`, name, prod: "1.4.2", rec: "1.5.0", dev: "1.6.0-rc" }));
export const ColonnesQuiGrandissent = {
    render: () => (_jsx("div", { style: { width: 1100 }, children: _jsx(Table, { label: "Conteneurs par environnement", columns: MATRIX_COLS, rows: MATRIX_ROWS, storageId: "storybook:table:grow" }) })),
    play: async ({ canvasElement }) => {
        const [first = 0, prod = 0, , dev = 0] = [...canvasElement.querySelectorAll('[role="columnheader"]')].map((h) => h.getBoundingClientRect().width);
        // La première garde sa largeur ; les environnements se partagent le reste, à parts égales.
        await expect(Math.round(first)).toBe(260);
        await expect(Math.abs(prod - dev)).toBeLessThan(2);
        await expect(prod).toBeGreaterThan(260);
    },
};
const ARBRE = [
    {
        id: "n1",
        name: "Plateforme",
        owner: "Camille Martin",
        children: [
            { id: "n1a", name: "Authentification", owner: "Louis Bernard", children: [{ id: "n1a1", name: "Carte agent", owner: "Hugo Petit" }] },
            { id: "n1b", name: "Journalisation", owner: "Hugo Petit" },
        ],
    },
    { id: "n2", name: "Outils", owner: "Louis Bernard", hasChildren: true },
];
const chargerEnfants = fn(async () => [{ id: "n2a", name: "Exports", owner: "Camille Martin" }]);
/**
 * Lignes enfants (D-506) : chevron dans la colonne principale, 16 px de retrait par niveau. Sur la ligne, → déplie,
 * ← replie puis remonte au parent ; enfants chargés au premier dépliage.
 */
export const LignesEnfants = {
    render: () => (_jsx("div", { className: "flex h-[360px] flex-col p-4", children: _jsx(Table, { label: "Composants", columns: [{ id: "name", label: "Nom" }, { id: "owner", label: "Responsable", width: 160 }], rows: ARBRE, loadChildren: chargerEnfants }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByRole("treegrid", { name: "Composants" })).toBeInTheDocument());
        const parent = c.getByRole("row", { name: /Plateforme/ });
        await waitFor(() => expect(parent).toHaveAttribute("aria-expanded", "false"));
        await userEvent.tab();
        await expect(parent).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await waitFor(() => expect(parent).toHaveAttribute("aria-expanded", "true"));
        const child = c.getByRole("row", { name: /Authentification/ });
        await waitFor(() => expect(child).toHaveAttribute("aria-level", "2"));
        await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
        await expect(parent).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await waitFor(() => expect(parent).toHaveAttribute("aria-expanded", "false"));
        await expect(c.queryByRole("row", { name: /Authentification/ })).toBeNull();
        // Clic sur le chevron : enfants chargés.
        const outils = c.getByRole("row", { name: /Outils/ });
        await userEvent.click(outils.querySelector("[aria-hidden] svg").parentElement);
        await waitFor(() => expect(c.getByRole("row", { name: /Exports/ })).toBeInTheDocument());
        await expect(chargerEnfants).toHaveBeenCalledTimes(1);
    },
};
/** Largeur du contenu : colonnes collées au nom, première réglable, place libre à droite (D-530). */
export const LargeurDuContenu = {
    render: () => (_jsx("div", { className: "flex h-[300px] w-[1000px] flex-col p-4", children: _jsx(Table, { label: "Conteneurs", width: "content", selectionMode: "none", columns: [
                { id: "name", label: "Conteneur", width: 220 },
                { id: "int", label: "Intégration", width: 120 },
                { id: "prod", label: "Production", width: 120 },
            ], rows: [
                { id: "a", name: "facturation-api", int: "2.5.0", prod: "2.4.1" },
                { id: "b", name: "portail-web", int: "1.9.0", prod: "1.7.3" },
            ] }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const grid = c.getByRole("grid", { name: "Conteneurs" });
        // 220 + 120 + 120 : le tableau ne s'étire pas sur les 1000 px.
        await expect(grid.getBoundingClientRect().width).toBeLessThan(600);
        // Première colonne réglable : sa poignée existe, comme celles des autres colonnes.
        await expect(c.getByRole("slider", { name: /Largeur de la colonne Conteneur/ })).toBeTruthy();
    },
};
