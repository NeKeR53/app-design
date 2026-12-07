import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Page, PageGrid, PageSection } from "./Page";
import { Card } from "../../components/Card/Card";
import { Select } from "../../components/Select/Select";
import { Table } from "../../components/Table/Table";
import { Code } from "../../components/Code/Code";
import { Badge } from "../../components/Badge/Badge";
import { ProgressBar } from "../../components/ProgressBar/ProgressBar";
import { ArrowDown } from "../../icons";
import { Copy } from "../../../.storybook/story-icons";
const meta = {
    title: "Gabarits/Page",
    component: Page,
    parameters: { layout: "fullscreen" },
};
export default meta;
const Frame = ({ children, height = 480, width }) => (_jsx("div", { style: { height, ...(width ? { width } : {}) }, className: "border-b border-line", children: children }));
/** Glisser de fichiers simulé dans le DOM. */
const files = (...names) => {
    const data = new DataTransfer();
    for (const name of names)
        data.items.add(new File(["date;montant"], name, { type: "text/csv" }));
    return data;
};
const actions = () => [
    { id: "export", label: "Exporter", primary: true, onPress: fn() },
    { id: "copy", label: "Copier le lien", icon: _jsx(Copy, {}), onPress: fn() },
    { id: "csv", label: "Télécharger en CSV", icon: _jsx(ArrowDown, {}), onPress: fn() },
];
const periods = [
    { id: "week", label: "Semaine" },
    { id: "month", label: "Mois" },
    { id: "year", label: "Année" },
];
function Filters() {
    return (_jsxs(_Fragment, { children: [_jsx(Select, { label: "P\u00E9riode", hideLabel: true, options: periods, defaultValue: "month", width: "sm" }), _jsx(Select, { label: "Service", hideLabel: true, options: [
                    { id: "all", label: "Tous les services" },
                    { id: "sales", label: "Ventes" },
                ], defaultValue: "all", width: "md" })] }));
}
const rows = Array.from({ length: 24 }, (_, i) => ({ id: String(i), ref: `DEM-${1042 - i}`, amount: `${(250 - i * 7).toFixed(2).replace(".", ",")}` }));
function Blocks() {
    return (_jsxs(_Fragment, { children: [_jsx(PageSection, { title: "Plus gros montants", description: "Mars, tous services.", actions: [{ id: "more", label: "Voir tout", primary: true, onPress: fn() }], children: _jsx(Table, { label: "Plus gros montants", columns: [
                        { id: "ref", label: "Demande" },
                        { id: "amount", label: "Montant", align: "end", width: 120 },
                    ], rows: rows }) }), _jsx(PageSection, { title: "Requ\u00EAte", children: _jsx(Code, { block: true, children: "SELECT ref, montant FROM demandes ORDER BY montant DESC" }) })] }));
}
/** Barre d'outils, blocs espacés de 24 px, pied (D-217). */
export const Zones = {
    render: () => (_jsx(Frame, { children: _jsx(Page, { toolbar: _jsx(Filters, {}), actions: actions(), actionsLabel: "Rapport", footer: "128 demandes ce mois-ci", children: _jsx(Blocks, {}) }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const bar = c.getByRole("toolbar", { name: "Rapport" });
        await expect(within(bar).getByRole("button", { name: "Exporter" })).toBeVisible();
        const foot = canvasElement.querySelector("footer");
        await expect(foot).toHaveTextContent("128 demandes ce mois-ci");
        const [a, b] = c.getAllByRole("region");
        await expect(Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom)).toBe(24);
        // Barre et pied restent en place pendant le défilement.
        const scroller = canvasElement.querySelector("[data-page-content]");
        const barTop = bar.getBoundingClientRect().top;
        const footTop = foot.getBoundingClientRect().top;
        scroller.scrollTop = 300;
        await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
        await expect(bar.getBoundingClientRect().top).toBe(barTop);
        await expect(foot.getBoundingClientRect().top).toBe(footTop);
        // Sans `onDropFiles`, des fichiers glissés ne montrent aucun cadre (D-418).
        const page = canvasElement.querySelector(".socle-page");
        page.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: files("a.csv") }));
        await expect(canvasElement.querySelector("[data-page-drop]")).toBeNull();
    },
};
/** Barre étroite : une ligne qui défile à l'horizontale ; le focus reste atteignable (D-217). */
export const BarreEtroite = {
    render: () => (_jsx(Frame, { width: 420, height: 240, children: _jsx(Page, { toolbar: _jsxs(_Fragment, { children: [_jsx(Filters, {}), _jsx(Select, { label: "Responsable", hideLabel: true, options: [{ id: "any", label: "Tous les responsables" }], defaultValue: "any", width: "md" })] }), actions: actions(), children: _jsx(PageSection, { title: "R\u00E9sum\u00E9", children: _jsx("p", { className: "m-0", children: "Une ligne de filtres plus large que la page." }) }) }) })),
    play: async ({ canvasElement }) => {
        const row = canvasElement.querySelector("[data-page-toolbar]");
        await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
        const bar = within(canvasElement).getByRole("toolbar");
        await expect(Math.round(bar.getBoundingClientRect().height)).toBeLessThan(80);
    },
};
/** `fill` : le contenu remplit la hauteur sans défiler (D-218). */
export const Remplir = {
    render: () => (_jsx(Frame, { height: 360, children: _jsx(Page, { fill: true, toolbar: _jsx(Filters, {}), children: _jsx("div", { "data-testid": "editor", className: "rounded-lg border border-line bg-field" }) }) })),
    play: async ({ canvasElement }) => {
        const editor = within(canvasElement).getByTestId("editor");
        const scroller = canvasElement.querySelector("[data-page-content]");
        await expect(editor.getBoundingClientRect().height).toBeGreaterThan(200);
        await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
    },
};
/** Chargement : squelettes à la place des blocs, barre et pied gardés (D-215). */
export const Chargement = {
    render: () => (_jsx(Frame, { children: _jsx(Page, { state: "loading", toolbar: _jsx(Filters, {}), footer: "\u2014", children: _jsx(Blocks, {}) }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("status", { name: "Chargement…" })).toBeInTheDocument();
        await expect(c.getByRole("toolbar")).toBeVisible();
        await expect(c.queryByRole("region")).toBeNull();
    },
};
/** Erreur : message et « Réessayer » (D-215). */
export const Erreur = {
    render: function E() {
        const [n, setN] = useState(0);
        return (_jsxs(Frame, { children: [_jsx(Page, { state: "error", onRetry: () => setN((x) => x + 1), children: _jsx(Blocks, {}) }), _jsx("output", { "data-testid": "retries", children: n })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("alert")).toHaveTextContent("Impossible de charger la page");
        await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
        await expect(c.getByTestId("retries")).toHaveTextContent("1");
    },
};
/** États d'une section : chargement, erreur, vide avec action (D-216). */
export const EtatsDeSection = {
    render: function S() {
        const [created, setCreated] = useState(false);
        return (_jsx(Frame, { height: 560, children: _jsxs(Page, { children: [_jsx(PageSection, { title: "Activit\u00E9", state: "loading" }), _jsx(PageSection, { title: "Montants", state: "error", onRetry: fn() }), _jsx(PageSection, { title: "Objectifs", actions: [{ id: "x", label: "Masquée en cas d'erreur", onPress: fn() }], ...(created ? {} : { empty: { title: "Aucun objectif", description: "Fixez un objectif pour suivre le mois.", action: { id: "new", label: "Nouvel objectif", onPress: () => setCreated(true) } } }), children: _jsx("p", { className: "m-0", children: "Objectif cr\u00E9\u00E9." }) })] }) }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { name: "Activité" })).toBeVisible();
        await expect(c.getByRole("status")).toBeInTheDocument();
        await expect(c.getByRole("alert")).toHaveTextContent("Impossible de charger cette partie");
        await userEvent.click(c.getByRole("button", { name: "Nouvel objectif" }));
        await expect(c.getByText("Objectif créé.")).toBeVisible();
    },
};
const metrics = [
    { label: "Commandes", value: "1 284", delta: { text: "+12 % sur 30 jours", tone: "positive" } },
    { label: "En retard", value: "37", delta: { text: "+5 depuis hier", tone: "negative", trend: "up" } },
    { label: "Chiffre d’affaires", value: "86 k€", delta: { text: "stable" } },
    { label: "Devis à relancer", value: "9" },
];
function Metrics({ count = 4 }) {
    return (_jsx(_Fragment, { children: metrics.slice(0, count).map((m) => (_jsx(Card, { variant: "metric", label: m.label, value: m.value, ...(m.delta ? { delta: m.delta } : {}) }, m.label))) }));
}
/** Les cases d'une grille, dans l'ordre : leur rectangle à l'écran. */
const cells = (root, index = 0) => [...(root.querySelectorAll("[data-page-grid]")[index]?.children ?? [])].map((c) => c.getBoundingClientRect());
/** Nombre de cases sur la première ligne. */
const firstRow = (rects) => rects.filter((r) => Math.round(r.top) === Math.round(rects[0].top)).length;
/** Deux blocs côte à côte : même haut, 24 px entre eux, même hauteur (D-403). */
export const Grille = {
    render: () => (_jsx(Frame, { width: 960, height: 520, children: _jsxs(Page, { toolbar: _jsx(Filters, {}), children: [_jsx(PageGrid, { children: _jsx(Blocks, {}) }), _jsx(PageSection, { title: "\u00C0 savoir", children: _jsx("p", { className: "m-0", children: "Un bloc apr\u00E8s la grille reprend toute la largeur." }) })] }) })),
    play: async ({ canvasElement }) => {
        const region = (name) => within(canvasElement).getByRole("region", { name }).getBoundingClientRect();
        const [a, b, c] = [region("Plus gros montants"), region("Requête"), region("À savoir")];
        await expect(Math.round(a.top)).toBe(Math.round(b.top));
        await expect(Math.round(b.left - a.right)).toBe(24);
        await expect(Math.abs(a.width - b.width)).toBeLessThan(1);
        const [left, right] = cells(canvasElement);
        await expect(Math.round(left.height)).toBe(Math.round(right.height));
        // Le bloc suivant passe sous la grille, à 24 px, sur toute sa largeur.
        await expect(Math.round(c.top - Math.max(a.bottom, b.bottom))).toBe(24);
        await expect(Math.round(c.right - c.left)).toBe(Math.round(b.right - a.left));
    },
};
/** Quatre chiffres clés sur une ligne, de même hauteur (D-403, D-361). */
export const GrilleDeCartes = {
    render: () => (_jsx(Frame, { width: 1200, height: 240, children: _jsx(Page, { children: _jsx(PageGrid, { columns: 4, children: _jsx(Metrics, {}) }) }) })),
    play: async ({ canvasElement }) => {
        const rects = cells(canvasElement);
        await expect(rects).toHaveLength(4);
        await expect(firstRow(rects)).toBe(4);
        await expect(new Set(rects.map((r) => Math.round(r.height))).size).toBe(1);
        await expect(Math.round(rects[1].left - rects[0].right)).toBe(24);
    },
};
/** Pied d'un élément suivi : ligne d'état et barre d'avancement. */
function TrackedFooter({ status, tone, when, progress }) {
    return (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2 text-sm text-fg-3", children: [_jsx(Badge, { tone: tone, children: status }), _jsx("span", { children: when })] }), _jsx(ProgressBar, { label: `Exécution n° ${120 + progress}`, value: progress, showValue: progress < 100, ...(tone === "danger" ? { tone: "danger" } : {}) })] }));
}
const trackedActions = [
    { id: "run", label: "Relancer", icon: _jsx(ArrowDown, { size: 16 }), onPress: fn() },
    { id: "copy", label: "Copier le lien", icon: _jsx(Copy, {}), onPress: fn() },
];
function TrackedBlocks() {
    return (_jsxs(_Fragment, { children: [_jsx(PageSection, { framed: true, title: "Import des commandes", description: "Production \u00B7 tous les jours", actions: trackedActions, footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "il y a 2 h", progress: 100 }) }), _jsx(PageSection, { framed: true, title: "Export comptable", description: "Production \u00B7 chaque lundi", actions: trackedActions, footer: _jsx(TrackedFooter, { status: "En \u00E9chec", tone: "danger", when: "il y a 3 jours", progress: 100 }), children: _jsx("p", { className: "m-0 text-sm text-danger", children: "La connexion au serveur a expir\u00E9 apr\u00E8s 30 secondes. Le fichier du lundi n'a pas \u00E9t\u00E9 envoy\u00E9." }) }), _jsx(PageSection, { framed: true, title: "Sauvegarde nocturne", description: "Recette", actions: trackedActions, footer: _jsx(TrackedFooter, { status: "En cours", tone: "info", when: "lanc\u00E9e il y a 4 min", progress: 40 }), children: _jsx("p", { className: "m-0 text-sm text-fg-3", children: "Ex\u00E9cution pr\u00E9c\u00E9dente : r\u00E9ussie." }) })] }));
}
/**
 * Blocs encadrés d'une grille (D-423) : trait fin, titre `--fs-md`, marge `--pad`. Le pied (ligne d'état, barre
 * d'avancement) est collé en bas : les trois pieds sont alignés, quelle que soit la hauteur du contenu.
 */
export const GrilleDeBlocsEncadres = {
    render: () => (_jsx(Frame, { width: 1100, height: 320, children: _jsx(Page, { children: _jsx(PageGrid, { columns: 3, children: _jsx(TrackedBlocks, {}) }) }) })),
    play: async ({ canvasElement }) => {
        const rects = cells(canvasElement);
        await expect(firstRow(rects)).toBe(3);
        await expect(new Set(rects.map((r) => Math.round(r.height))).size).toBe(1);
        const sections = [...canvasElement.querySelectorAll("[data-page-grid] > section")];
        for (const section of sections) {
            const s = getComputedStyle(section);
            await expect(s.borderTopWidth).toBe("1px");
            await expect(s.borderTopLeftRadius).toBe("12px");
            // Titre compact : la taille de texte de base, pas celle d'un titre de section.
            const h2 = section.querySelector("h2");
            const fsMd = getComputedStyle(section).getPropertyValue("--fs-md").trim();
            await expect(getComputedStyle(h2).fontSize).toBe(fsMd);
        }
        // Pieds collés en bas : même bas, à la marge intérieure du bloc.
        const feet = sections.map((section) => section.querySelector("[data-section-footer]").getBoundingClientRect());
        await expect(new Set(feet.map((r) => Math.round(r.bottom))).size).toBe(1);
        const pad = parseFloat(getComputedStyle(sections[0]).paddingBottom);
        await expect(Math.round(sections[0].getBoundingClientRect().bottom - feet[0].bottom)).toBe(Math.round(pad + 1));
        // Le bloc le plus court a de la place libre au-dessus de son pied.
        const firstHead = sections[0].querySelector("h2").getBoundingClientRect();
        await expect(feet[0].top - firstHead.bottom).toBeGreaterThan(24);
    },
};
/** Le pied ne montre que des données prêtes : caché pendant le chargement, l'erreur et l'état vide (D-423). Sans `framed`, pas de cadre. */
export const PiedDeBloc = {
    render: () => (_jsx(Frame, { width: 1100, height: 360, children: _jsxs(Page, { children: [_jsxs(PageGrid, { columns: 3, children: [_jsx(PageSection, { framed: true, title: "Chargement", state: "loading", footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "hier", progress: 100 }) }), _jsx(PageSection, { framed: true, title: "Erreur", state: "error", onRetry: fn(), footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "hier", progress: 100 }) }), _jsx(PageSection, { framed: true, title: "Vide", empty: { title: "Aucune exécution" }, footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "hier", progress: 100 }) })] }), _jsx(PageSection, { title: "Sans cadre", footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "hier", progress: 100 }), children: _jsx("p", { className: "m-0", children: "Un bloc sans `framed` garde son dessin ; son pied vient apr\u00E8s le contenu." }) })] }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryAllByRole("progressbar")).toHaveLength(1);
        const plain = c.getByRole("region", { name: "Sans cadre" });
        await expect(getComputedStyle(plain).borderTopWidth).toBe("0px");
        await expect(plain).not.toHaveAttribute("data-framed");
        await expect(within(plain).getByRole("progressbar")).toBeVisible();
    },
};
function Narrow({ width, columns, count }) {
    return (_jsx(Frame, { width: width, height: 300, children: _jsx(Page, { children: _jsx(PageGrid, { columns: columns, children: _jsx(Metrics, { count: count }) }) }) }));
}
/** La grille prend moins de colonnes quand elle rétrécit : 4 passe à 2 (jamais 3), 3 passe à 2, puis une seule (D-403). */
export const GrilleEtroite = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx(Narrow, { width: 720, columns: 4, count: 4 }), _jsx(Narrow, { width: 700, columns: 3, count: 3 }), _jsx(Narrow, { width: 420, columns: 2, count: 2 })] })),
    play: async ({ canvasElement }) => {
        const four = cells(canvasElement, 0);
        await expect(firstRow(four)).toBe(2);
        await expect(Math.round(four[2].left)).toBe(Math.round(four[0].left));
        const three = cells(canvasElement, 1);
        await expect(firstRow(three)).toBe(2);
        const two = cells(canvasElement, 2);
        await expect(firstRow(two)).toBe(1);
        await expect(Math.round(two[1].top - two[0].bottom)).toBe(24);
        // Jamais sous 240 px par colonne.
        for (const r of [...four, ...three, ...two])
            await expect(r.width).toBeGreaterThanOrEqual(240);
    },
};
/** Fichiers glissés au-dessus de la page : cadre sur toute la page, barre et pied compris ; le dépôt appelle `onDropFiles` (D-418). */
export const DepotDeFichiers = {
    args: { onDropFiles: fn() },
    render: (args) => (_jsx(Frame, { children: _jsx(Page, { toolbar: _jsx(Filters, {}), actions: actions(), actionsLabel: "Rapport", footer: "128 demandes ce mois-ci", onDropFiles: args.onDropFiles ?? fn(), children: _jsx(Blocks, {}) }) })),
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const page = canvasElement.querySelector(".socle-page");
        const label = "Déposez les fichiers pour les ajouter";
        page.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: files("releve.csv") }));
        const frame = await c.findByText(label);
        await expect(frame).toBeVisible();
        // Toute la page, à 12 px des bords : la barre d'outils et le pied sont sous le cadre.
        const box = page.getBoundingClientRect();
        const drawn = frame.getBoundingClientRect();
        await expect(Math.round(drawn.top - box.top)).toBe(12);
        await expect(Math.round(box.bottom - drawn.bottom)).toBe(12);
        await expect(drawn.top).toBeLessThan(c.getByRole("toolbar", { name: "Rapport" }).getBoundingClientRect().bottom);
        await expect(getComputedStyle(frame).pointerEvents).toBe("none");
        // Le glisser sort de la page : le cadre disparaît.
        page.dispatchEvent(new DragEvent("dragleave", { bubbles: true, relatedTarget: document.body }));
        await waitFor(() => expect(c.queryByText(label)).toBeNull());
        // Il revient, puis le dépôt transmet les fichiers et retire le cadre.
        const data = files("releve-novembre.csv", "releve-decembre.csv");
        page.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: data }));
        await c.findByText(label);
        page.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }));
        await waitFor(() => expect(c.queryByText(label)).toBeNull());
        await expect(args.onDropFiles).toHaveBeenCalledTimes(1);
        await expect(args.onDropFiles).toHaveBeenCalledWith([...data.files]);
    },
};
/** Survol vu par l'app (le système capte le glisser, Tauri) : le cadre s'affiche sans événement du DOM, avec son texte (D-418). */
export const DepotSignaleParLApp = {
    render: () => (_jsx(Frame, { children: _jsx(Page, { toolbar: _jsx(Filters, {}), actions: actions(), actionsLabel: "Rapport", footer: "128 demandes ce mois-ci", isDraggingFiles: true, dropLabel: "D\u00E9posez le relev\u00E9 pour l'importer", children: _jsx(Blocks, {}) }) })),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByText("Déposez le relevé pour l'importer")).toBeVisible();
    },
};
/**
 * Relecture en fond (D-426) : la page et ses blocs restent affichés. `Page isRefreshing` : une barre de 2 px sous la
 * barre d'outils, sans déplacer le contenu, et `aria-busy` sur le contenu. `PageSection isRefreshing` : la barre sous
 * le titre du bloc, ou sur le bord haut du cadre avec `framed`. Hors de l'état `ready`, l'option est ignorée.
 */
export const Relecture = {
    render: () => {
        const [page, setPage] = useState(false);
        return (_jsx(Frame, { width: 1100, height: 520, children: _jsxs(Page, { toolbar: _jsx("span", { className: "text-sm text-fg-2", children: "P\u00E9riode : 30 jours" }), actions: [{ id: "toggle", label: page ? "Arrêter la relecture" : "Relire la page", primary: true, onPress: () => setPage((v) => !v) }], isRefreshing: page, children: [_jsxs(PageGrid, { columns: 3, children: [_jsx(PageSection, { framed: true, title: "Bloc encadr\u00E9 qui relit", isRefreshing: true, footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "il y a 2 h", progress: 100 }), children: _jsx("p", { className: "m-0 text-sm text-fg-2", children: "Les donn\u00E9es restent ; la barre suit le bord haut du cadre." }) }), _jsx(PageSection, { framed: true, title: "Bloc encadr\u00E9 au repos", footer: _jsx(TrackedFooter, { status: "R\u00E9ussi", tone: "success", when: "hier", progress: 100 }) }), _jsx(PageSection, { framed: true, title: "Chargement : l'option est ignor\u00E9e", state: "loading", isRefreshing: true })] }), _jsx(PageSection, { title: "Bloc sans cadre qui relit", description: "La barre passe sous le titre.", isRefreshing: true, children: _jsx("p", { className: "m-0", children: "Le contenu ne bouge pas." }) })] }) }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const framed = c.getByRole("region", { name: "Bloc encadré qui relit" });
        await expect(framed).toHaveAttribute("aria-busy", "true");
        const bar = within(framed).getByRole("progressbar", { name: "Mise à jour…" });
        // Sur le bord haut du cadre, à l'intérieur du trait.
        await expect(Math.abs(bar.getBoundingClientRect().top - framed.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
        await expect(bar.getBoundingClientRect().height).toBe(2);
        await expect(c.getByRole("region", { name: "Bloc encadré au repos" })).not.toHaveAttribute("aria-busy");
        await expect(c.getByRole("region", { name: "Chargement : l'option est ignorée" })).not.toHaveAttribute("aria-busy");
        // Sans cadre : la barre est entre le titre et le contenu, le contenu ne bouge pas.
        const plain = c.getByRole("region", { name: "Bloc sans cadre qui relit" });
        const plainBar = within(plain).getByRole("progressbar");
        const head = within(plain).getByRole("heading").getBoundingClientRect();
        await expect(plainBar.getBoundingClientRect().top).toBeGreaterThanOrEqual(head.bottom);
        // Page : la barre ne déplace pas le contenu.
        const content = canvasElement.querySelector("[data-page-content]");
        const firstTop = framed.getBoundingClientRect().top;
        await userEvent.click(c.getByRole("button", { name: "Relire la page" }));
        await waitFor(() => expect(content).toHaveAttribute("aria-busy", "true"));
        await expect(framed.getBoundingClientRect().top).toBe(firstTop);
        const pageBar = content.querySelector(":scope > div > [data-reload-bar]");
        await expect(Math.round(pageBar.getBoundingClientRect().top)).toBe(Math.round(content.getBoundingClientRect().top));
    },
};
/** Barre d'outils en bandeau : gris, arrondi, dans la marge de la page, sans filet (D-532). */
export const BarreEnBandeau = {
    render: () => (_jsx("div", { className: "h-[420px]", children: _jsx(Page, { toolbarAppearance: "band", toolbar: _jsx(Filters, {}), actions: actions(), actionsLabel: "Rapport", children: _jsx(PageSection, { title: "Contenu", children: "Le tableau commence sous le bandeau." }) }) })),
    play: async ({ canvasElement }) => {
        const bar = within(canvasElement).getByRole("toolbar", { name: "Rapport" });
        await expect(getComputedStyle(bar).borderBottomStyle).toBe("none");
    },
};
/** `columns="fill"` : tableau de cartes du même type, autant de colonnes de 340 px qu'il en tient, 12 px d'écart (D-540). */
export const TableauDeCartes = {
    render: () => (_jsx("div", { className: "w-[1100px]", children: _jsx(PageGrid, { columns: "fill", children: ["api-commandes", "web-boutique", "relances", "paie"].map((name) => (_jsx(Card, { title: name, children: "main" }, name))) }) })),
    play: async ({ canvasElement }) => {
        const grid = canvasElement.querySelector('[data-page-grid="fill"]');
        const s = getComputedStyle(grid);
        await expect(s.columnGap).toBe("12px");
        await expect(s.gridTemplateColumns.split(" ")).toHaveLength(3);
    },
};
