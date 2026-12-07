import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "../../components/Badge/Badge";
import { Table } from "../../components/Table/Table";
import { Sparkline } from "../../components/Chart/Chart";
import { ProgressBar } from "../../components/ProgressBar/ProgressBar";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { ExternalArrow, RotateCcw, Square } from "../../icons";
import { Page, PageGrid, PageSection } from "../../templates/Page/Page";
import { RecipeShell, resetStoredState } from "../../../.storybook/recipe-shell";
const ITEMS = [
    { id: "import", name: "Import des commandes", where: "Production · toutes les heures", status: "success", when: "il y a 12 min", durations: [4.1, 3.8, 4.4, 4.0, 3.9, 4.2, 4.6, 4.1, 3.7, 4.0, 4.3, 3.9] },
    {
        id: "export",
        name: "Export comptable",
        where: "Production · chaque lundi",
        status: "failed",
        when: "il y a 3 jours",
        durations: [11, 12, 10.5, 11.2, 12.4, 11.8, 13, 12.1, 30],
        error: "La connexion au serveur a expiré après 30 secondes. Le fichier du lundi n'a pas été envoyé.",
    },
    { id: "backup", name: "Sauvegarde nocturne", where: "Production · chaque nuit", status: "running", when: "lancée il y a 4 min", progress: 40, durations: [9, 9.5, 8.8, 10.2, 9.9, 9.4, 9.1, 9.6, 10.4, 9.8] },
    { id: "deploy", name: "Déploiement du site", where: "Recette · à chaque fusion", status: "success", when: "il y a 2 h", durations: [6.2, 5.9, 6.5, 6.1, 5.4, 5.8, 6.0, 5.6, 5.5, 5.2, 5.3, 5.1] },
    { id: "index", name: "Index de recherche", where: "Production · toutes les 6 h", status: "queued", when: "prévue dans 18 min", durations: [2.2, 2.4, 2.1, 2.6, 2.3, 2.5, 2.4, 2.8, 2.7, 2.9] },
    { id: "certs", name: "Renouvellement des certificats", where: "Tous les environnements · chaque semaine", status: "success", when: "hier à 03:00", durations: [1.2, 1.1, 1.3, 1.2, 1.2, 1.4, 1.3, 1.2] },
];
const STATUS = {
    success: { label: "Réussie", tone: "success" },
    failed: { label: "En échec", tone: "danger" },
    running: { label: "En cours", tone: "info" },
    queued: { label: "Planifiée", tone: "pending" },
};
const RUNS = [
    { id: "r1", item: "Sauvegarde nocturne", status: "running", when: "il y a 4 min", duration: "—" },
    { id: "r2", item: "Import des commandes", status: "success", when: "il y a 12 min", duration: "4 min" },
    { id: "r3", item: "Import des commandes", status: "success", when: "il y a 1 h", duration: "4,3 min" },
    { id: "r4", item: "Déploiement du site", status: "success", when: "il y a 2 h", duration: "5,1 min" },
    { id: "r5", item: "Import des commandes", status: "success", when: "il y a 2 h", duration: "4 min" },
    { id: "r6", item: "Renouvellement des certificats", status: "success", when: "hier à 03:00", duration: "1,2 min" },
    { id: "r7", item: "Export comptable", status: "failed", when: "il y a 3 jours", duration: "30 min" },
];
const minutes = (v) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(v)} min`;
/* ---------- Un bloc par élément suivi ---------- */
/**
 * Pied : l'état et la dernière exécution sur une ligne, toujours la dernière : elle se compare d'un bloc à l'autre.
 * La barre d'avancement n'existe que pendant une exécution, au-dessus de cette ligne (D-432) : une barre pleine
 * après coup ne dit rien.
 */
function RunFooter({ item }) {
    const s = STATUS[item.status];
    return (_jsxs("div", { className: "flex flex-col gap-2", children: [item.status === "running" && _jsx(ProgressBar, { label: "Ex\u00E9cution en cours", value: item.progress ?? 0, showValue: true }), _jsxs("div", { className: "flex items-center justify-between gap-2 text-sm text-fg-3", children: [_jsx(Badge, { tone: s.tone, children: s.label }), _jsx("span", { children: item.when })] })] }));
}
function TrackedBlock({ item, onRun, refreshing }) {
    const running = item.status === "running";
    const actions = [
        running
            ? { id: "stop", label: "Arrêter", icon: _jsx(Square, {}), onPress: () => undefined, confirm: { title: `Arrêter « ${item.name} » ?`, confirmLabel: "Arrêter" } }
            : { id: "run", label: "Relancer", icon: _jsx(RotateCcw, {}), onPress: () => onRun(item.id) },
        { id: "logs", label: "Ouvrir le journal", icon: _jsx(ExternalArrow, {}), onPress: () => undefined },
        { id: "pause", label: "Suspendre la planification", onPress: () => undefined },
    ];
    const last = item.durations[item.durations.length - 1];
    return (_jsx(PageSection, { framed: true, title: item.name, description: item.where, actions: actions, isRefreshing: refreshing, footer: _jsx(RunFooter, { item: item }), children: item.error ? (_jsx("p", { className: "m-0 text-sm text-danger", children: item.error })) : (_jsxs("div", { className: "flex flex-col gap-1", children: [_jsxs("p", { className: "m-0 text-sm text-fg-3", children: ["Dur\u00E9e des ", item.durations.length, " derni\u00E8res ex\u00E9cutions"] }), _jsx(Sparkline, { values: item.durations, formatValue: minutes, fromZero: true, label: `Durée des ${item.durations.length} dernières exécutions, de ${minutes(item.durations[0])} à ${minutes(last)}` })] })) }));
}
function TrackingBoard({ state = "ready" }) {
    const [filter, setFilter] = useState("all");
    const [rerun, setRerun] = useState(null);
    const [view, setView] = useState("taches");
    const items = state === "empty" ? [] : ITEMS.filter((i) => filter === "all" || (filter === "failed" ? i.status === "failed" : i.status === "running"));
    const failed = ITEMS.filter((i) => i.status === "failed").length;
    const running = ITEMS.filter((i) => i.status === "running").length;
    return (_jsx(RecipeShell, { page: "suivi", pageTitle: "Suivi", views: [
            { id: "taches", label: "Tâches" },
            { id: "historique", label: "Historique" },
        ], activeView: view, onViewChange: setView, children: view === "historique" ? (_jsx(Page, { children: _jsx(PageSection, { title: "Historique", description: "La liste des ex\u00E9cutions (ListPage) : un bloc y m\u00E8ne, filtr\u00E9.", children: null }) })) : (_jsx(Page, { toolbar: _jsx(SegmentedControl, { label: "\u00C9tat", options: [
                    { value: "all", label: "Toutes" },
                    { value: "failed", label: `En échec (${failed})` },
                    { value: "running", label: `En cours (${running})` },
                ], value: filter, onChange: setFilter }), actions: [{ id: "refresh", label: "Actualiser", icon: _jsx(RotateCcw, {}), onPress: () => undefined }], actionsLabel: "T\u00E2ches", isRefreshing: state === "refreshing", footer: state === "loading" ? undefined : `${ITEMS.length} tâches suivies · ${failed} en échec · mis à jour il y a 30 s`, children: state === "loading" ? (_jsx(PageSection, { framed: true, title: "T\u00E2ches", state: "loading" })) : items.length === 0 ? (_jsx(PageSection, { framed: true, title: "T\u00E2ches", empty: state === "empty"
                    ? { title: "Aucune tâche suivie", description: "Ajoutez une tâche pour suivre ses exécutions.", action: { id: "add", label: "Ajouter une tâche", onPress: () => undefined } }
                    : { title: "Aucune tâche dans cet état", action: { id: "all", label: "Voir toutes les tâches", onPress: () => setFilter("all") } } })) : (_jsxs(_Fragment, { children: [_jsx(PageGrid, { columns: 3, children: items.map((item) => state === "block-error" && item.id === "index" ? (_jsx(PageSection, { framed: true, title: item.name, description: item.where, state: "error", onRetry: () => undefined }, item.id)) : (_jsx(TrackedBlock, { item: item, onRun: setRerun, refreshing: rerun === item.id }, item.id))) }), items.length <= 6 && filter === "all" && (_jsx(PageSection, { framed: true, title: "Derni\u00E8res ex\u00E9cutions", actions: [{ id: "history", label: "Voir l'historique", primary: true, onPress: () => setView("historique") }], children: _jsx(Table, { label: "Derni\u00E8res ex\u00E9cutions", density: "compact", selectionMode: "none", columns: [
                                { id: "item", label: "Tâche" },
                                { id: "status", label: "État", width: 120 },
                                { id: "when", label: "Début", width: 140 },
                                { id: "duration", label: "Durée", align: "end", width: 96 },
                            ], rows: RUNS, renderCell: (row, id) => id === "item" ? row.item : id === "status" ? _jsx(Badge, { tone: STATUS[row.status].tone, children: STATUS[row.status].label }) : id === "when" ? row.when : row.duration }) }))] })) })) }));
}
/* ---------- Stories ---------- */
const meta = {
    title: "Recettes/Tableau de suivi",
    component: TrackingBoard,
    parameters: { layout: "fullscreen" },
    beforeEach: resetStoredState,
};
export default meta;
/** Référence (captures) : filtre d'état, six blocs encadrés sur deux lignes de trois, pieds alignés. */
export const Reference = {};
/** Les blocs d'une ligne ont la même hauteur et leurs pieds sont alignés (D-423) ; tout tient sur un écran. */
export const GrilleAlignee = {
    play: async ({ canvasElement }) => {
        const sections = [...canvasElement.querySelectorAll("[data-page-grid] > section")];
        await expect(sections).toHaveLength(6);
        const feet = sections.slice(0, 3).map((s) => Math.round(s.querySelector("[data-section-footer]").getBoundingClientRect().bottom));
        if (window.innerWidth >= 1200)
            await expect(new Set(feet).size).toBe(1);
    },
};
/** La barre d'avancement n'existe que pendant une exécution (D-432) ; « Arrêter » remplace « Relancer » (D-437). */
export const AvancementPendantLExecution = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(within(c.getByRole("region", { name: "Sauvegarde nocturne" })).getByRole("progressbar", { name: "Exécution en cours" })).toBeVisible();
        await expect(within(c.getByRole("region", { name: "Sauvegarde nocturne" })).getByRole("button", { name: /Arrêter/ })).toBeVisible();
        for (const name of ["Import des commandes", "Export comptable", "Index de recherche"])
            await expect(within(c.getByRole("region", { name })).queryByRole("progressbar")).toBeNull();
    },
};
/** La courbe porte la dernière valeur et son unité, depuis zéro (D-435). */
export const CourbeChiffree = {
    play: async ({ canvasElement }) => {
        const block = within(canvasElement).getByRole("region", { name: "Import des commandes" });
        await expect(block.querySelector("[data-sparkline-value]")).toHaveTextContent("3,9 min");
    },
};
/** Tableau court : les dernières exécutions sous la grille, sur toute la largeur ; « Voir l'historique » y mène (D-438). */
export const TableauCourt = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const recent = c.getByRole("region", { name: "Dernières exécutions" });
        await expect(within(recent).getAllByRole("row").length).toBeGreaterThan(5);
        await userEvent.click(within(recent).getByRole("button", { name: "Voir l'historique" }));
        await waitFor(() => expect(c.getByRole("region", { name: "Historique" })).toBeVisible());
    },
};
/** Le filtre s'applique tout de suite ; un filtre sans élément dit l'absence et ramène à « Toutes ». */
export const Filtre = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("radio", { name: "En échec (1)" }));
        await waitFor(() => expect(canvasElement.querySelectorAll("[data-page-grid] > section")).toHaveLength(1));
        await expect(c.getByRole("region", { name: "Export comptable" })).toBeVisible();
    },
};
/** « Relancer » : le bloc garde ses données, une barre de 2 px défile sur son bord haut, il porte `aria-busy` (D-426). */
export const Relancer = {
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const block = c.getByRole("region", { name: "Import des commandes" });
        await userEvent.click(within(block).getByRole("button", { name: /Relancer/ }));
        await waitFor(() => expect(block).toHaveAttribute("aria-busy", "true"));
        await expect(within(block).getByRole("progressbar", { name: "Mise à jour…" })).toBeInTheDocument();
        await expect(within(block).getByText("Réussie")).toBeVisible();
    },
};
/** Premier chargement : barre d'outils tout de suite ; un seul bloc attend, la page ne passe pas en `loading` (D-427). */
export const Chargement = {
    args: { state: "loading" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("radio", { name: "Toutes" })).toBeVisible();
        await expect(c.getByRole("region", { name: "Tâches" })).toBeVisible();
    },
};
/** « Actualiser » : toute la page relit, les blocs restent ; une barre de 2 px sous la barre d'outils (D-426). */
export const Relecture = {
    args: { state: "refreshing" },
    play: async ({ canvasElement }) => {
        const content = canvasElement.querySelector("[data-page-content]");
        await expect(content).toHaveAttribute("aria-busy", "true");
        await expect(canvasElement.querySelectorAll("[data-page-grid] > section")).toHaveLength(6);
    },
};
/** Échec d'un seul élément : son bloc dit l'échec et propose « Réessayer » ; les autres restent. */
export const ErreurDUnBloc = {
    args: { state: "block-error" },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(within(c.getByRole("region", { name: "Index de recherche" })).getByRole("button", { name: "Réessayer" })).toBeVisible();
        await expect(c.getByRole("region", { name: "Export comptable" })).toBeVisible();
    },
};
/** Aucun élément suivi : un bloc dit l'absence et propose d'en ajouter un. */
export const Vide = {
    args: { state: "empty" },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByText("Aucune tâche suivie")).toBeVisible();
    },
};
