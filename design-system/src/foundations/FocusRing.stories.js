import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Page } from "../templates/Page/Page";
import { SearchInput } from "../components/SearchInput/SearchInput";
import { Select } from "../components/Select/Select";
import { Button } from "../components/Button/Button";
import { IconButton } from "../components/IconButton/IconButton";
import { TextInput } from "../components/TextInput/TextInput";
import { TextArea } from "../components/TextArea/TextArea";
import { NumberField } from "../components/NumberField/NumberField";
import { ComboBox } from "../components/ComboBox/ComboBox";
import { DatePicker } from "../components/DatePicker/DatePicker";
import { Checkbox } from "../components/Checkbox/Checkbox";
import { Toggle } from "../components/Toggle/Toggle";
import { RadioButtonGroup } from "../components/RadioButtonGroup/RadioButtonGroup";
import { Slider } from "../components/Slider/Slider";
import { SegmentedControl } from "../components/SegmentedControl/SegmentedControl";
import { Link } from "../components/Link/Link";
import { Tag, TagGroup } from "../components/Tag/Tag";
import { Code } from "../components/Code/Code";
import { Table } from "../components/Table/Table";
import { MoreHorizontal } from "../icons";
/*
 * Anneau de focus (D-425) : un seul anneau, entier, aux tokens --focus-w et --focus, partout.
 * Chaque story parcourt ses contrôles au clavier et mesure l'anneau de chacun.
 */
const meta = {
    title: "Fondations/Anneau de focus",
    parameters: { layout: "fullscreen" },
};
export default meta;
/** Contrôle masqué (champ natif d'une case, bouton réservé aux lecteurs d'écran) : son anneau ne se voit pas. */
function hidden(el) {
    const r = el.getBoundingClientRect();
    return r.width <= 2 || r.height <= 2;
}
// Lu une fois : ajouter une sonde au document dans un `waitFor` relancerait le `waitFor` (il observe le DOM).
let focusCache;
const focusColor = () => {
    if (focusCache)
        return focusCache;
    const probe = document.createElement("i");
    probe.style.color = "var(--focus)";
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    focusCache = c;
    return c;
};
/** Anneaux visibles dans la story, et les côtés qu'un conteneur qui défile rogne. */
function rings(root) {
    const out = [];
    const focus = focusCache ?? "";
    for (const el of root.querySelectorAll("*")) {
        const cs = getComputedStyle(el);
        // Cadre de champ (D-549) : le focus colore son bord, sans contour ; compté comme son anneau.
        const fieldFrame = cs.outlineStyle === "none" && parseFloat(cs.borderTopWidth) > 0 && cs.borderTopColor === focus && el.matches(":focus, :focus-within");
        if (!fieldFrame && (cs.outlineStyle === "none" || parseFloat(cs.outlineWidth) === 0 || hidden(el)))
            continue;
        const r = el.getBoundingClientRect();
        const g = fieldFrame ? 0 : parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
        const ring = { l: r.left - g, t: r.top - g, r: r.right + g, b: r.bottom + g };
        const clipped = new Set();
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const ps = getComputedStyle(p);
            if (ps.overflowX === "visible" && ps.overflowY === "visible")
                continue;
            const pr = p.getBoundingClientRect();
            const c = { l: pr.left + parseFloat(ps.borderLeftWidth), t: pr.top + parseFloat(ps.borderTopWidth), r: pr.right - parseFloat(ps.borderRightWidth), b: pr.bottom - parseFloat(ps.borderBottomWidth) };
            if (ring.l < c.l - 0.5)
                clipped.add("gauche");
            if (ring.r > c.r + 0.5)
                clipped.add("droite");
            if (ring.t < c.t - 0.5)
                clipped.add("haut");
            if (ring.b > c.b + 0.5)
                clipped.add("bas");
        }
        // Rogné des quatre côtés : champ natif masqué (case, bouton radio), son anneau ne se voit pas.
        if (clipped.size === 4)
            continue;
        out.push({ el, clipped: [...clipped] });
    }
    return out;
}
/** Le contrôle qui a le focus a un seul anneau, entier, de 1 px sur son bord, à la couleur --focus (D-549). */
async function expectOneRing(root) {
    focusColor();
    const label = (el) => `${el.tagName.toLowerCase()} « ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)} »`;
    // Laisse à React Aria le temps de poser ses attributs ; le message nomme les anneaux trouvés.
    await waitFor(() => expect(rings(root).map((r) => label(r.el)).length === 1 ? "un anneau" : rings(root).map((r) => label(r.el)).join(" + ") || "aucun anneau").toBe("un anneau"));
    const [ring] = rings(root);
    const name = label(ring.el);
    const cs = getComputedStyle(ring.el);
    await expect({ name, clipped: ring.clipped }).toEqual({ name, clipped: [] });
    // Un trait de 1 px à la couleur --focus, posé sur le bord (D-549) : contour, ou bord d'un cadre de champ.
    const border = cs.outlineStyle === "none";
    await expect({ name, width: border ? cs.borderTopWidth : cs.outlineWidth, color: border ? cs.borderTopColor : cs.outlineColor }).toEqual({ name, width: "1px", color: focusColor() });
}
/** Tabule `stops` fois et vérifie l'anneau à chaque arrêt. */
async function tabThrough(root, stops) {
    for (let i = 0; i < stops; i++) {
        await userEvent.tab();
        await expectOneRing(root);
    }
}
const periods = [
    { id: "week", label: "Semaine" },
    { id: "month", label: "Mois" },
];
/** Le défaut d'origine : une barre de recherche dans la barre d'outils de Page, qui défile à l'horizontale. */
export const DansUneBarreDOutils = {
    render: () => (_jsx("div", { style: { height: 320 }, className: "border-b border-line", children: _jsx(Page, { toolbar: _jsxs(_Fragment, { children: [_jsx(SearchInput, { label: "les demandes", onChange: () => { } }), _jsx(Select, { label: "P\u00E9riode", hideLabel: true, options: periods, defaultValue: "month", width: "sm" }), _jsx(Button, { children: "Filtrer" })] }), actions: [{ id: "more", label: "Plus d'actions", icon: _jsx(MoreHorizontal, {}), onPress: () => { } }], actionsLabel: "Demandes", children: _jsx("p", { className: "m-0 text-fg-2", children: "Contenu de la page." }) }) })),
    play: async ({ canvasElement }) => {
        await tabThrough(canvasElement, 3);
        await expect(within(canvasElement).getByRole("combobox", { name: /Rechercher dans les demandes/ })).not.toHaveFocus();
    },
};
/** Barre étroite : le contrôle atteint au clavier défile jusqu'à la vue, son anneau reste entier. */
export const BarreQuiDefile = {
    render: () => (_jsx("div", { style: { height: 200, width: 420 }, className: "border-b border-line", children: _jsx(Page, { toolbar: _jsxs(_Fragment, { children: [_jsx(SearchInput, { label: "les demandes", onChange: () => { } }), _jsx(Select, { label: "P\u00E9riode", hideLabel: true, options: periods, defaultValue: "month", width: "sm" }), _jsx(Button, { children: "Filtrer" })] }), children: _jsx("p", { className: "m-0 text-fg-2", children: "Contenu." }) }) })),
    play: async ({ canvasElement }) => {
        await tabThrough(canvasElement, 3);
    },
};
const ROWS = [
    { id: "1", name: "Budget 2027", owner: "Louis Bernard" },
    { id: "2", name: "Contrat cadre", owner: "Camille Martin" },
];
const COLS = [
    { id: "name", label: "Nom" },
    { id: "owner", label: "Responsable" },
];
/** Tous les contrôles, au clavier : un seul anneau, entier, partout. */
export const TousLesControles = {
    render: () => (_jsxs("div", { className: "flex max-w-[760px] flex-col gap-4 p-6", children: [_jsxs("div", { className: "flex flex-wrap items-end gap-3", children: [_jsx(TextInput, { label: "Nom", width: "md" }), _jsx(NumberField, { label: "Quantit\u00E9" }), _jsx(DatePicker, { label: "\u00C9ch\u00E9ance" }), _jsx(ComboBox, { label: "Pays", items: [{ id: "fr", label: "France" }, { id: "be", label: "Belgique" }] }), _jsx(Select, { label: "P\u00E9riode", options: periods, defaultValue: "month", width: "sm" })] }), _jsx(TextArea, { label: "Notes" }), _jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [_jsx(Checkbox, { children: "Recevoir les alertes" }), _jsx(Toggle, { children: "Mode compact" }), _jsx(SegmentedControl, { label: "Affichage", options: [{ value: "l", label: "Liste" }, { value: "g", label: "Grille" }] })] }), _jsxs(RadioButtonGroup, { label: "Livraison", children: [_jsx(RadioButtonGroup.Option, { value: "std", children: "Standard" }), _jsx(RadioButtonGroup.Option, { value: "exp", children: "Express" })] }), _jsx(Slider, { label: "Volume", minValue: 0, maxValue: 10, defaultValue: 4 }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx(Button, { variant: "primary", children: "Enregistrer" }), _jsx(Button, { children: "Annuler" }), _jsx(IconButton, { icon: _jsx(MoreHorizontal, {}), label: "Plus d'actions" }), _jsx(Link, { href: "#aide", children: "Aide" }), _jsxs(TagGroup, { label: "\u00C9tiquettes", children: [_jsx(Tag, { id: "urgent", children: "Urgent" }), _jsx(Tag, { id: "client", children: "Client" })] })] }), _jsx(Code, { block: true, children: "pnpm install\npnpm build" })] })),
    play: async ({ canvasElement }) => {
        // Nom, Quantité, Échéance (jour, mois, année, calendrier), Pays (champ, bouton), Période, Notes,
        // case, interrupteur, affichage, livraison, volume, deux boutons, « … », Aide, étiquettes, code.
        await tabThrough(canvasElement, 20);
    },
};
/** Tableau : la ligne, puis la cellule atteinte aux flèches, ont l'anneau Socle, tracé dedans. */
export const CellulesDeTableau = {
    render: () => (_jsx("div", { style: { height: 220 }, className: "flex flex-col p-6", children: _jsx(Table, { label: "Documents", columns: COLS, rows: ROWS }) })),
    play: async ({ canvasElement }) => {
        await userEvent.tab();
        await expectOneRing(canvasElement);
        await userEvent.keyboard("{ArrowRight}");
        await expectOneRing(canvasElement);
        await expect(rings(canvasElement)[0]?.el.getAttribute("role")).toMatch(/gridcell|rowheader/);
    },
};
/** À la souris, un bouton ne montre pas d'anneau (règle du socle) ; un champ texte le montre. */
export const DiscretALaSouris = {
    render: () => (_jsxs("div", { className: "flex items-end gap-3 p-6", children: [_jsx(Button, { children: "Enregistrer" }), _jsx(TextInput, { label: "Nom", width: "md" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Enregistrer" }));
        await expect(rings(canvasElement)).toHaveLength(0);
        await userEvent.click(c.getByRole("textbox", { name: /^Nom/ }));
        await expectOneRing(canvasElement);
    },
};
