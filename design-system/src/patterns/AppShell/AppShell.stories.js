import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppShell } from "./AppShell";
import { Sidebar } from "../Sidebar/Sidebar";
import { IconButton } from "../../components/IconButton/IconButton";
import { Button } from "../../components/Button/Button";
import { ActionBar } from "../ActionBar/ActionBar";
import { ArrowDown, Bell, Plus, Settings } from "../../icons";
import { DemoDetail } from "../Drawer/Drawer.stories";
import { Doc } from "../../../.storybook/story-icons";
import { SocleProvider } from "../../provider/SocleProvider";
import { SearchInput } from "../../components/SearchInput/SearchInput";
const meta = {
    title: "Patterns/AppShell",
    component: AppShell,
    parameters: { layout: "fullscreen" },
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.startsWith("storybook:"))
                localStorage.removeItem(k);
    },
};
export default meta;
const body = () => within(document.body);
const mod = () => (/mac/i.test(navigator.platform) ? "Meta" : "Control");
const Search = () => (_jsxs("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": true, children: [_jsx("circle", { cx: "11", cy: "11", r: "7" }), _jsx("path", { d: "m21 21-4.3-4.3" })] }));
function Demo() {
    const [page, setPage] = useState("docs");
    const [views, setViews] = useState([
        { id: "all", label: "Tous les documents" },
        { id: "new", label: "Créer un rapport" },
        { id: "r1", label: "Rapport trimestriel", closable: true },
    ]);
    const [view, setView] = useState("all");
    return (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: "Documents", views: views, activeView: view, onViewChange: setView, onViewClose: (id) => setViews((v) => v.filter((x) => x.id !== id)), actions: _jsx(IconButton, { icon: _jsx(Search, {}), label: "Rechercher", shortcut: "Mod+K" }), detail: _jsx(DemoDetail, {}), sidebar: _jsxs(Sidebar, { selectedId: page, onSelectionChange: setPage, account: _jsx(Sidebar.Account, { name: "Camille Martin", detail: "Admin", onSettings: () => { } }), children: [_jsx(Sidebar.Item, { id: "home", icon: _jsx(Doc, {}), label: "Accueil", tabbar: true }), _jsx(Sidebar.Item, { id: "docs", icon: _jsx(Doc, {}), label: "Documents", tabbar: true }), _jsx(Sidebar.Item, { id: "plan", icon: _jsx(Doc, {}), label: "Planning", tabbar: true }), _jsx(Sidebar.Item, { id: "contacts", icon: _jsx(Doc, {}), label: "Contacts" })] }), children: _jsxs("div", { className: "p-6", children: [_jsx("h2", { className: "m-0 mb-2 text-xl font-semibold", children: views.find((v) => v.id === view)?.label }), _jsxs("p", { className: "m-0 text-fg-2", children: ["Page \u00AB ", page, " \u00BB. Le gabarit de la page se place ici."] })] }) }) }));
}
export const ParDefaut = { render: () => _jsx(Demo, {}) };
/** Sidebar dépliée à l'ouverture ; repliée, l'état est mémorisé (D-016). Mod+B la redéplie. */
export const SidebarMemorisee = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
        await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull());
        await expect(localStorage.getItem("storybook:shell:sidebar-collapsed")).toBe("true");
        await userEvent.keyboard(`{${mod()}>}b{/${mod()}}`);
        await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
    },
};
/** Repliée : overlay au survol du bouton, fermé 250 ms après la sortie (D-017). */
export const SidebarOverlay = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
        await userEvent.hover(c.getByRole("button", { name: "Déplier la sidebar" }));
        await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
        await userEvent.unhover(c.getByRole("button", { name: "Déplier la sidebar" }));
        await expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
        await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull(), { timeout: 1000 });
    },
};
/** Overlay : reste ouvert tant que le focus clavier est dedans ; se ferme quand le focus en sort, souris dehors. */
export const SidebarOverlayFocus = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
        await userEvent.hover(c.getByRole("button", { name: "Déplier la sidebar" }));
        const nav = await waitFor(() => c.getByRole("navigation", { name: "Navigation principale" }));
        // Modalité clavier, puis focus sur un élément de l'overlay.
        await userEvent.keyboard("{Shift}");
        within(nav).getAllByRole("row")[0].focus();
        await userEvent.unhover(c.getByRole("button", { name: "Déplier la sidebar" }));
        await new Promise((done) => setTimeout(done, 600));
        await expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
        // Le focus sort, la souris est dehors : l'overlay se ferme.
        c.getByRole("button", { name: "Panneau de détail" }).focus();
        await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull(), { timeout: 1000 });
    },
};
/** Panneau de détail : bascule par le bouton et Mod+. ; état mémorisé (D-018). */
export const PanneauDetail = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Panneau de détail" }));
        await waitFor(() => expect(c.queryByRole("complementary", { name: "Détail" })).toBeNull());
        await userEvent.keyboard(`{${mod()}>}.{/${mod()}}`);
        await waitFor(() => expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible());
    },
};
/** Largeur réglable de 240 px jusqu'à laisser 360 px au contenu, flèches par 16 px, double-clic : défaut (D-025, D-402). */
export const DetailRedimensionnable = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const handle = c.getByRole("separator", { name: "Largeur du panneau de détail" });
        const panel = c.getByRole("complementary", { name: "Détail" });
        const main = canvasElement.ownerDocument.querySelector("main");
        const w0 = panel.getBoundingClientRect().width;
        const max = Math.round(w0 + main.getBoundingClientRect().width - 360);
        handle.focus();
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(Math.min(max, w0 + 32))));
        for (let i = 0; i < 80; i++)
            await userEvent.keyboard("{ArrowLeft}");
        await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(max));
        await expect(Math.round(main.getBoundingClientRect().width)).toBe(360);
        await userEvent.dblClick(handle);
        await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(w0)));
        // À la souris : glisser la poignée vers la gauche élargit le panneau.
        const box = handle.getBoundingClientRect();
        const at = (x, buttons = 1) => ({ clientX: x, clientY: box.top + 100, bubbles: true, pointerId: 1, buttons });
        handle.dispatchEvent(new PointerEvent("pointerdown", at(box.left + 3)));
        window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 97)));
        window.dispatchEvent(new PointerEvent("pointerup", at(box.left - 97, 0)));
        await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(Math.min(max, w0 + 100))));
    },
};
/** Glisser au-dessus d'une iframe (une page) : un voile couvre la fenêtre ; un relâché perdu
 *  ne laisse pas le glisser actif, le survol suivant ne déplace plus la poignée (D-402). */
export const DetailGlisserSurIframe = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const doc = canvasElement.ownerDocument;
        const frame = doc.createElement("iframe");
        frame.title = "Page";
        frame.srcdoc = "<body style='margin:0'>Page</body>";
        frame.style.cssText = "width:100%;height:400px;border:0";
        doc.querySelector("main")?.prepend(frame);
        const handle = c.getByRole("separator", { name: "Largeur du panneau de détail" });
        const panel = c.getByRole("complementary", { name: "Détail" });
        const w0 = Math.round(panel.getBoundingClientRect().width);
        const box = handle.getBoundingClientRect();
        const at = (x, buttons) => ({ clientX: x, clientY: box.top + 100, bubbles: true, pointerId: 1, buttons });
        handle.dispatchEvent(new PointerEvent("pointerdown", at(box.left + 3, 1)));
        // Pendant le glisser, le voile passe au-dessus de l'iframe.
        await waitFor(() => expect(doc.querySelector("[data-socle-drag-veil]")).not.toBeNull());
        window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 57, 1)));
        await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(w0 + 60));
        // Le relâché est perdu (hors de la fenêtre) : le mouvement suivant arrive sans bouton pressé.
        window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 157, 0)));
        await waitFor(() => expect(doc.querySelector("[data-socle-drag-veil]")).toBeNull());
        window.dispatchEvent(new PointerEvent("pointermove", at(box.left - 257, 0)));
        await expect(Math.round(panel.getBoundingClientRect().width)).toBe(w0 + 60);
        // Un nouveau glisser repart de la largeur atteinte.
        const box2 = handle.getBoundingClientRect();
        handle.dispatchEvent(new PointerEvent("pointerdown", { ...at(box2.left + 3, 1), clientY: box.top + 100 }));
        window.dispatchEvent(new PointerEvent("pointermove", { ...at(box2.left - 37, 1) }));
        window.dispatchEvent(new PointerEvent("pointerup", at(box2.left - 37, 0)));
        await waitFor(() => expect(Math.round(panel.getBoundingClientRect().width)).toBe(w0 + 100));
        frame.remove();
    },
};
/** Onglets de vues dans la barre ; la sidebar ne touche pas aux onglets (D-021). */
export const OngletsDeVues = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("tab", { name: /Créer un rapport/ }));
        await expect(c.getByRole("heading", { name: "Créer un rapport" })).toBeVisible();
        // Le contenu est le tabpanel de la vue active, relié par aria-controls.
        const tab = c.getByRole("tab", { name: /Créer un rapport/ });
        const panel = await waitFor(() => c.getByRole("tabpanel", { name: /Créer un rapport/ }));
        await expect(tab).toHaveAttribute("aria-controls", panel.id);
        await userEvent.click(c.getByRole("row", { name: /Planning/ }));
        await expect(c.getAllByRole("tab")).toHaveLength(3);
    },
};
/** Échap ferme ce qui flotte : l'overlay de la sidebar. */
export const Echap = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
        await userEvent.hover(c.getByRole("button", { name: "Déplier la sidebar" }));
        await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("navigation", { name: "Navigation principale" })).toBeNull());
    },
};
/** Libellés internes traduits par l'option `messages` de SocleProvider (D-089). */
export const Traduction = {
    render: () => (_jsx(SocleProvider, { storageKey: "storybook", messages: { collapseSidebar: "Collapse sidebar", detailPanel: "Detail panel", mainNavigation: "Main navigation", settings: "Settings", viewsOf: (p) => `Views of ${p}` }, children: _jsx(Demo, {}) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: "Collapse sidebar" })).toBeVisible();
        await expect(c.getByRole("button", { name: "Detail panel" })).toBeVisible();
        await expect(c.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
        await expect(c.getByRole("tablist", { name: "Views of Documents" })).toBeVisible();
        // Une entrée absente garde la valeur française.
        await expect(c.getByRole("button", { name: "Précédent" })).toBeVisible();
    },
};
/* ---------- P13 : actions de page (D-220 à D-222) ---------- */
const topbarActions = [
    { id: "new", label: "Nouveau document", primary: true, onPress: () => { } },
    { id: "export", label: "Exporter en CSV", icon: _jsx(ArrowDown, {}), onPress: () => { } },
    { id: "add", label: "Ajouter un dossier", icon: _jsx(Plus, {}), onPress: () => { } },
    { id: "settings", label: "Réglages de la liste", icon: _jsx(Settings, {}), onPress: () => { } },
    { id: "import", label: "Importer un fichier…", onPress: () => { } },
];
function ActionsDemo() {
    const [width, setWidth] = useState(undefined);
    return (_jsx("div", { className: "fixed inset-y-0 left-0", style: { width: width ?? "100%" }, children: _jsx(AppShell, { pageTitle: "Documents", views: [
                { id: "all", label: "Tous les documents" },
                { id: "shared", label: "Partagés" },
            ], activeView: "all", onViewChange: () => { }, actions: _jsxs(_Fragment, { children: [_jsx(IconButton, { icon: _jsx(Bell, {}), label: "Notifications" }), _jsx(ActionBar, { zone: "topbar", actions: topbarActions })] }), detail: _jsx(DemoDetail, {}), sidebar: _jsx(Sidebar, { selectedId: "docs", onSelectionChange: () => { }, account: _jsx(Sidebar.Account, { name: "Camille Martin", onSettings: () => { } }), children: _jsx(Sidebar.Item, { id: "docs", icon: _jsx(Doc, {}), label: "Documents" }) }), children: _jsxs("div", { className: "flex gap-2 p-6", children: [_jsx(Button, { onPress: () => setWidth(undefined), children: "Fen\u00EAtre large" }), _jsx(Button, { onPress: () => setWidth(900), children: "Fen\u00EAtre moyenne" }), _jsx(Button, { onPress: () => setWidth(700), children: "Fen\u00EAtre \u00E9troite" })] }) }) }));
}
/**
 * Action principale à texte dans la barre du haut (D-220) ; repli selon la place (D-221) :
 * les icônes passent dans « … » depuis la fin, puis le bouton à texte. La cloche reste.
 */
export const ActionsDePage = {
    render: () => _jsx(ActionsDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const bar = () => within(c.getByRole("banner"));
        await waitFor(() => expect(bar().getByRole("button", { name: "Nouveau document" })).toHaveTextContent("Nouveau document"));
        await expect(bar().getByRole("button", { name: "Réglages de la liste" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Fenêtre moyenne" }));
        await waitFor(() => expect(bar().queryByRole("button", { name: "Réglages de la liste" })).toBeNull());
        await expect(bar().getByRole("button", { name: "Nouveau document" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Fenêtre étroite" }));
        await waitFor(() => expect(bar().queryByRole("button", { name: "Nouveau document" })).toBeNull());
        await expect(bar().getByRole("button", { name: "Notifications" })).toBeVisible();
        // Le bouton à texte replié passe en tête de « … », puis les icônes, dans leur ordre.
        await userEvent.click(bar().getByRole("button", { name: "Plus d'actions" }));
        const items = await waitFor(() => body().getAllByRole("menuitem"));
        await expect(items[0]).toHaveAccessibleName("Nouveau document");
        await userEvent.keyboard("{Escape}");
        await userEvent.click(c.getByRole("button", { name: "Fenêtre large" }));
        await waitFor(() => expect(bar().getByRole("button", { name: "Réglages de la liste" })).toBeVisible());
    },
};
/* ---------- P15 : largeurs du panneau de détail (D-240 à D-242) ---------- */
function WidthDemo({ form = false }) {
    return (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: "Contacts", detail: _jsx(DemoDetail, {}), ...(form ? { detailWidth: "form" } : {}), detailExpandable: true, sidebar: _jsx(Sidebar, { selectedId: "contacts", onSelectionChange: () => { }, account: _jsx(Sidebar.Account, { name: "Camille Martin", onSettings: () => { } }), children: _jsx(Sidebar.Item, { id: "contacts", icon: _jsx(Doc, {}), label: "Contacts" }) }), children: _jsx("div", { className: "p-6", children: "Liste des contacts." }) }) }));
}
const cssPx = (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
/** Largeur de départ `form` (--detail-w-form) ; la largeur réglée est mémorisée à part (D-240). */
export const DetailFormulaire = {
    render: () => _jsx(WidthDemo, { form: true }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const panel = c.getByRole("complementary", { name: "Détail" });
        await expect(Math.round(panel.getBoundingClientRect().width)).toBe(Math.round(cssPx("--detail-w-form")));
        c.getByRole("separator", { name: "Largeur du panneau de détail" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await waitFor(() => expect(localStorage.getItem("storybook:shell:detail-width:form")).not.toBeNull());
        await expect(localStorage.getItem("storybook:shell:detail-width")).toBeNull();
    },
};
/** Agrandir : bouton bascule ; panneau large, sans poignée ; le contenu garde 360 px ; état mémorisé (D-241). */
export const DetailLarge = {
    render: () => _jsx(WidthDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const panel = () => c.getByRole("complementary", { name: "Détail" });
        const w0 = panel().getBoundingClientRect().width;
        const expand = c.getByRole("button", { name: "Agrandir le panneau de détail" });
        await expect(expand).toHaveAttribute("aria-pressed", "false");
        await userEvent.click(expand);
        await waitFor(() => expect(panel().getBoundingClientRect().width).toBeGreaterThan(w0 + 100));
        await expect(panel().getBoundingClientRect().width).toBeLessThanOrEqual(960);
        await expect(c.getByRole("main").getBoundingClientRect().width).toBeGreaterThanOrEqual(359);
        await expect(c.queryByRole("separator", { name: "Largeur du panneau de détail" })).toBeNull();
        await expect(expand).toHaveAttribute("aria-pressed", "true");
        await expect(localStorage.getItem("storybook:shell:detail-wide")).toBe("true");
        // Réduire rend la largeur d'avant.
        await userEvent.click(expand);
        await waitFor(() => expect(Math.round(panel().getBoundingClientRect().width)).toBe(Math.round(w0)));
        // Panneau fermé : pas de bouton Agrandir.
        await userEvent.click(c.getByRole("button", { name: "Panneau de détail" }));
        await waitFor(() => expect(c.queryByRole("button", { name: "Agrandir le panneau de détail" })).toBeNull());
    },
};
/** Repère du bouton de repli : sa zone, à gauche de la barre du haut. */
const collapseZone = (root) => {
    const zone = within(root).getByRole("button", { name: "Replier la sidebar" }).closest("span")?.parentElement;
    if (!zone)
        throw new Error("zone du bouton de repli introuvable");
    return zone;
};
/**
 * Un clic sur `el` déplace-t-il la fenêtre (et le double-clic l'agrandit-il) ? Même règle que le script de Tauri 2.12
 * (`window/scripts/drag.js`) : on remonte depuis l'élément cliqué ; un élément cliquable sans l'attribut bloque ;
 * `false` bloque ; `deep` accepte tout le sous-arbre ; une valeur vide n'accepte qu'un clic direct (D-458).
 */
function dragsFrom(el) {
    const clickable = (e) => ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA", "LABEL", "SUMMARY"].includes(e.tagName) ||
        (e.hasAttribute("contenteditable") && e.getAttribute("contenteditable") !== "false") ||
        (e.hasAttribute("tabindex") && e.getAttribute("tabindex") !== "-1") ||
        ["button", "link", "menuitem", "tab", "checkbox", "radio", "switch", "option"].includes(e.getAttribute("role") ?? "");
    for (let e = el; e; e = e.parentElement) {
        if (!(e instanceof HTMLElement))
            continue;
        const attr = e.getAttribute("data-tauri-drag-region");
        if (clickable(e) && attr === null)
            return false;
        if (attr === null)
            continue;
        if (attr === "false")
            return false;
        if (attr === "deep")
            return true;
        if (attr === "" || attr === "true")
            return e === el;
    }
    return false;
}
/**
 * macOS fenêtré : 78 px réservés aux boutons de fenêtre. La barre déplace la fenêtre et l'agrandit au double-clic sur
 * ses parties vides : titre, place libre des actions, espaces entre onglets (D-020, D-458). Les boutons et les onglets
 * restent cliquables.
 */
export const MacFenetre = {
    render: () => (_jsx(SocleProvider, { platform: "macos", storageKey: "storybook:mac", children: _jsx(Demo, {}) })),
    play: async ({ canvasElement }) => {
        const zone = collapseZone(canvasElement);
        await expect(getComputedStyle(zone).paddingLeft).toBe("78px");
        const c = within(canvasElement);
        const banner = c.getByRole("banner");
        await expect(banner).toHaveAttribute("data-tauri-drag-region", "deep");
        // Une seule zone, sur la barre : les blocs enfants n'ont pas l'attribut.
        await expect(banner.querySelectorAll("[data-tauri-drag-region]")).toHaveLength(0);
        // Parties vides : titre, place libre des actions, liste des onglets, bloc de gauche.
        for (const el of [
            c.getByRole("heading", { level: 1 }),
            banner.querySelector("[data-socle-fit]"),
            c.getByRole("tablist"),
            zone,
            banner,
        ])
            await expect(dragsFrom(el)).toBe(true);
        // Éléments cliquables : ils bloquent, le clic reste à eux.
        for (const el of [c.getByRole("button", { name: "Replier la sidebar" }), c.getByRole("button", { name: "Rechercher" }), c.getAllByRole("tab")[0]])
            await expect(dragsFrom(el)).toBe(false);
    },
};
/**
 * macOS plein écran (`isFullscreen`) : les boutons de fenêtre sont cachés, aucune place réservée ;
 * le bouton de repli se place comme sur le web ; la barre ne déplace plus la fenêtre (D-020).
 */
export const MacPleinEcran = {
    render: () => (_jsx(SocleProvider, { platform: "macos", isFullscreen: true, storageKey: "storybook:mac-fs", children: _jsx(Demo, {}) })),
    play: async ({ canvasElement }) => {
        const zone = collapseZone(canvasElement);
        await expect(getComputedStyle(zone).paddingLeft).not.toBe("78px");
        await expect(getComputedStyle(zone).paddingLeft).toBe(getComputedStyle(zone).paddingRight);
        const banner = within(canvasElement).getByRole("banner");
        await expect(banner).not.toHaveAttribute("data-tauri-drag-region");
        await expect(banner.querySelector("[data-tauri-drag-region]")).toBeNull();
        // Le bouton reste cliquable : la sidebar se replie.
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Replier la sidebar" }));
        await waitFor(() => expect(within(canvasElement).getByRole("button", { name: "Déplier la sidebar" })).toBeInTheDocument());
    },
};
/** Fenêtre Windows pilotée par la story : l'état agrandi suit le bouton du milieu, comme `onResized` dans une app. */
function WindowsDemo({ onAction }) {
    const [maximized, setMaximized] = useState(false);
    return (_jsx(SocleProvider, { platform: "windows", storageKey: "storybook:win", windowControls: {
            onMinimize: () => onAction?.("minimize"),
            onToggleMaximize: () => {
                onAction?.("toggle-maximize");
                setMaximized((v) => !v);
            },
            onClose: () => onAction?.("close"),
            isMaximized: maximized,
        }, children: _jsx(Demo, {}) }));
}
/**
 * Windows avec `windowControls` : réduire, agrandir (puis restaurer) et fermer, en haut à droite, 46 px chacun,
 * toute la hauteur de la barre ; ils ne déplacent pas la fenêtre et restent hors de la tabulation (D-020, D-422).
 * Les actions de la page s'arrêtent 8 px avant eux ; le reste de la barre se glisse et s'agrandit au double-clic (D-458, D-459).
 */
export const WindowsFenetre = {
    render: () => _jsx(WindowsDemo, { onAction: (a) => (window.__winActions ??= []).push(a) }),
    play: async ({ canvasElement }) => {
        const w = window;
        w.__winActions = [];
        const c = within(canvasElement);
        const banner = c.getByRole("banner");
        const reduce = c.getByRole("button", { name: "Réduire" });
        const close = c.getByRole("button", { name: "Fermer" });
        // 46 px × hauteur de la barre, collés au bord droit, dans les 138 px réservés.
        const bar = banner.getBoundingClientRect();
        for (const b of [reduce, c.getByRole("button", { name: "Agrandir" }), close]) {
            const r = b.getBoundingClientRect();
            await expect(r.width).toBe(46);
            await expect(r.height).toBe(bar.height - 1);
            await expect(b).not.toHaveAttribute("data-tauri-drag-region");
            await expect(dragsFrom(b)).toBe(false);
            await expect(b).toHaveAttribute("tabindex", "-1");
        }
        await expect(Math.round(close.getBoundingClientRect().right)).toBe(Math.round(bar.right));
        await expect(Math.round(bar.right - reduce.getBoundingClientRect().left)).toBe(138);
        // Les boutons de fenêtre ne déplacent jamais la fenêtre ; le reste de la barre, si (D-458).
        await expect(banner.querySelector("[data-socle-window-controls]")).toHaveAttribute("data-tauri-drag-region", "false");
        await expect(banner).toHaveAttribute("data-tauri-drag-region", "deep");
        await expect(dragsFrom(c.getByRole("heading", { level: 1 }))).toBe(true);
        // Les actions de la page s'arrêtent 8 px avant « Réduire » : l'écart de la barre ailleurs (`pr-2`, D-459).
        const actions = banner.querySelector("[data-socle-fit]");
        await expect(Math.round(reduce.getBoundingClientRect().left - actions.getBoundingClientRect().right)).toBe(8);
        // Comme la barre native de Windows (D-459) : glisser une partie vide déplace la fenêtre, le double-clic l'agrandit
        // ou la restaure ; les boutons de fenêtre et les autres boutons gardent leur clic. Le script de Tauri écoute
        // `mousedown` sur le document (detail 1 : start_dragging, detail 2 : internal_toggle_maximize) ; on le rejoue ici.
        const calls = [];
        const tauri = (e) => {
            if (e.button === 0 && (e.detail === 1 || e.detail === 2) && dragsFrom(e.composedPath()[0]))
                calls.push(e.detail === 2 ? "internal_toggle_maximize" : "start_dragging");
        };
        const press = (el, detail) => el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true, button: 0, detail }));
        document.addEventListener("mousedown", tauri);
        try {
            for (const empty of [c.getByRole("heading", { level: 1 }), actions, c.getByRole("tablist")]) {
                press(empty, 1);
                press(empty, 2);
            }
            await expect(calls).toEqual(["start_dragging", "internal_toggle_maximize", "start_dragging", "internal_toggle_maximize", "start_dragging", "internal_toggle_maximize"]);
            calls.length = 0;
            for (const button of [reduce, c.getByRole("button", { name: "Agrandir" }), close, c.getByRole("button", { name: "Rechercher" })]) {
                press(button, 1);
                press(button, 2);
            }
            await expect(calls).toEqual([]);
        }
        finally {
            document.removeEventListener("mousedown", tauri);
        }
        // Survol de « Fermer » : rouge de Windows, glyphe blanc.
        await userEvent.hover(close);
        await waitFor(() => expect(getComputedStyle(close).backgroundColor).toBe("rgb(196, 43, 28)"));
        await expect(getComputedStyle(close).color).toBe("rgb(255, 255, 255)");
        await userEvent.unhover(close);
        // Les actions arrivent à l'app ; « Agrandir » devient « Restaurer ».
        await userEvent.click(reduce);
        await userEvent.click(c.getByRole("button", { name: "Agrandir" }));
        await waitFor(() => expect(c.getByRole("button", { name: "Restaurer" })).toBeInTheDocument());
        await userEvent.click(c.getByRole("button", { name: "Restaurer" }));
        await waitFor(() => expect(c.getByRole("button", { name: "Agrandir" })).toBeInTheDocument());
        await userEvent.click(close);
        await expect(w.__winActions).toEqual(["minimize", "toggle-maximize", "toggle-maximize", "close"]);
    },
};
/** Windows sans `windowControls` : la place est réservée, aucun bouton n'est dessiné (comportement d'avant D-422). */
export const WindowsSansBoutons = {
    render: () => (_jsx(SocleProvider, { platform: "windows", storageKey: "storybook:win-none", children: _jsx(Demo, {}) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryByRole("button", { name: "Réduire" })).toBeNull();
        await expect(c.queryByRole("button", { name: "Fermer" })).toBeNull();
        const actions = c.getByRole("banner").querySelector("[data-socle-fit]").parentElement;
        // 138 px réservés aux boutons du système, plus l'écart de 8 px de la barre (D-459).
        await expect(getComputedStyle(actions).paddingRight).toBe("146px");
    },
};
/** macOS : `windowControls` est ignorée, macOS garde ses boutons du système (D-422). */
export const MacIgnoreWindowControls = {
    render: () => (_jsx(SocleProvider, { platform: "macos", storageKey: "storybook:mac-wc", windowControls: { onMinimize: () => { }, onToggleMaximize: () => { }, onClose: () => { } }, children: _jsx(Demo, {}) })),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).queryByRole("button", { name: "Réduire" })).toBeNull();
        await expect(getComputedStyle(collapseZone(canvasElement)).paddingLeft).toBe("78px");
    },
};
/** L'app ouvre le panneau : un élément choisi dans la page l'ouvre, le bouton le referme (D-398). */
function PiloteDemo() {
    const [open, setOpen] = useState(false);
    return (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: "Tickets", detail: _jsx(DemoDetail, {}), isDetailOpen: open, onDetailOpenChange: setOpen, sidebar: _jsx(Sidebar, { selectedId: "t", onSelectionChange: () => { }, account: _jsx(Sidebar.Account, { name: "Camille Martin", onSettings: () => { } }), children: _jsx(Sidebar.Item, { id: "t", icon: _jsx(Doc, {}), label: "Tickets" }) }), children: _jsx("div", { className: "p-6", children: _jsx(Button, { onPress: () => setOpen(true), children: "Ouvrir le ticket" }) }) }) }));
}
export const PanneauPilote = {
    render: () => _jsx(PiloteDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryByRole("complementary", { name: "Détail" })).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Ouvrir le ticket" }));
        await waitFor(() => expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible());
        await userEvent.click(c.getByRole("button", { name: "Panneau de détail" }));
        await waitFor(() => expect(c.queryByRole("complementary", { name: "Détail" })).toBeNull());
        await userEvent.click(c.getByRole("button", { name: "Ouvrir le ticket" }));
        await waitFor(() => expect(c.getByRole("complementary", { name: "Détail" })).toBeVisible());
    },
};
const settingsInMain = { opened: 0 };
/**
 * Fenêtre détachée qui montre une page entière avec sa navigation (une fenêtre « Agents » ouverte à côté de la fenêtre
 * principale) : c'est un écran, elle prend AppShell (D-490). Son propre préfixe de mémorisation (`storageKey` du
 * SocleProvider) garde le repli de sa sidebar à part ; sans historique, `history={false}`. Le bouton de repli, Mod+B
 * et l'overlay au survol sont ceux de la fenêtre principale.
 */
export const FenetreDetachee = {
    render: function Render() {
        const [sel, setSel] = useState("a");
        return (_jsx(SocleProvider, { platform: "macos", storageKey: "storybook:agents", children: _jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: "Agents", history: false, sidebar: _jsx(Sidebar, { selectedId: sel, onSelectionChange: setSel, account: _jsx(Sidebar.Account, { name: "OneApp", detail: "Version 4.2", onSettings: () => settingsInMain.opened++ }), children: _jsxs(Sidebar.Section, { id: "agents", title: "Agents", children: [_jsx(Sidebar.TreeItem, { id: "a", title: "Correction des tests", subtitle: "Au travail", indicator: "activity" }), _jsx(Sidebar.TreeItem, { id: "b", title: "Revue du contrat", subtitle: "Question pos\u00E9e", status: "warning" })] }) }), children: _jsxs("div", { className: "p-6", children: ["Conversation \u00AB ", sel, " \u00BB."] }) }) }) }));
    },
    play: async ({ canvasElement }) => {
        settingsInMain.opened = 0;
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { name: "Agents" })).toBeVisible();
        await expect(c.queryByRole("button", { name: "Précédent" })).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Replier la sidebar" }));
        await waitFor(() => expect(c.queryByRole("navigation", { name: "Navigation principale" })).toBeNull());
        // Mémorisé sous le préfixe de la fenêtre : la fenêtre principale garde son propre état.
        await expect(localStorage.getItem("storybook:agents:shell:sidebar-collapsed")).toBe("true");
        await expect(localStorage.getItem("storybook:shell:sidebar-collapsed")).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Déplier la sidebar" }));
        await waitFor(() => expect(c.getByRole("navigation", { name: "Navigation principale" })).toBeVisible());
        // Les réglages restent accessibles depuis le pied : l'app les ouvre dans la fenêtre principale.
        await userEvent.click(c.getByRole("button", { name: "Réglages" }));
        await expect(settingsInMain.opened).toBe(1);
    },
};
function PageAvecBarre({ name }) {
    const [view, setView] = useState("list");
    const [count, setCount] = useState(0);
    return (_jsxs("div", { className: "p-6", children: [_jsx(AppShell.PageBar, { title: name === "docs" ? "Documents" : "Planning", views: [
                    { id: "list", label: "Liste" },
                    { id: "hist", label: "Historique" },
                ], activeView: view, onViewChange: setView, actions: _jsx(IconButton, { icon: _jsx(Plus, {}), label: `Ajouter (${count})`, onPress: () => setCount((n) => n + 1) }), ...(name === "docs" ? { detail: _jsx(DemoDetail, {}) } : {}) }), _jsxs("p", { className: "m-0 text-fg-2", children: ["Page \u00AB ", name, " \u00BB, vue \u00AB ", view, " \u00BB."] })] }));
}
function DemoBarreDeLaPage() {
    const [page, setPage] = useState("docs");
    return (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { sidebar: _jsxs(Sidebar, { selectedId: page, onSelectionChange: (id) => setPage(id), account: _jsx(Sidebar.Account, { name: "Camille Martin", detail: "Admin", onSettings: () => { } }), children: [_jsx(Sidebar.Item, { id: "docs", icon: _jsx(Doc, {}), label: "Documents" }), _jsx(Sidebar.Item, { id: "plan", icon: _jsx(Doc, {}), label: "Planning" })] }), children: _jsx(PageAvecBarre, { name: page }, page) }) }));
}
/**
 * La page remplit la barre (D-498) : titre, vues, actions et panneau viennent d'`AppShell.PageBar`, rendu dans la page.
 * Changer de page remplace tout : la page sans panneau n'a ni colonne ni bouton de panneau.
 */
export const BarreDeLaPage = {
    render: () => _jsx(DemoBarreDeLaPage, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const header = canvasElement.querySelector("header");
        await waitFor(() => expect(within(header).getByRole("heading", { level: 1 })).toHaveTextContent("Documents"));
        await expect(within(header).getByRole("tab", { name: "Liste" })).toHaveAttribute("aria-selected", "true");
        await userEvent.click(within(header).getByRole("tab", { name: "Historique" }));
        await expect(c.getByText(/vue « hist »/)).toBeVisible();
        await userEvent.click(within(header).getByRole("button", { name: "Ajouter (0)" }));
        await expect(within(header).getByRole("button", { name: "Ajouter (1)" })).toBeVisible();
        await expect(within(header).getByRole("button", { name: "Panneau de détail" })).toBeVisible();
        await userEvent.click(c.getByRole("row", { name: /^Planning/ }));
        await waitFor(() => expect(within(header).getByRole("heading", { level: 1 })).toHaveTextContent("Planning"));
        await expect(within(header).queryByRole("button", { name: "Panneau de détail" })).toBeNull();
    },
};
/** Recherche de la liste au centre de la barre, entre les onglets et les actions (D-531). */
export const RechercheAuCentre = {
    render: () => (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: "Conteneurs", views: [{ id: "all", label: "Tous" }], activeView: "all", onViewChange: () => { }, search: _jsx(SearchInput, { label: "les conteneurs", onChange: () => { } }), actions: _jsx(IconButton, { icon: _jsx(Plus, {}), label: "Ajouter" }), sidebar: _jsx(Sidebar, { selectedId: "c", onSelectionChange: () => { }, account: _jsx(Sidebar.Account, { name: "Camille Martin", onSettings: () => { } }), children: _jsx(Sidebar.Item, { id: "c", icon: _jsx(Doc, {}), label: "Conteneurs" }) }), children: _jsx("div", { className: "p-6", children: "Liste des conteneurs." }) }) })),
    play: async () => {
        const banner = body().getAllByRole("banner")[0];
        const search = within(banner).getByRole("combobox", { name: /Rechercher dans les conteneurs/ });
        const add = within(banner).getByRole("button", { name: "Ajouter" });
        // Au centre : après les onglets, avant les actions.
        await expect(search.getBoundingClientRect().left).toBeGreaterThan(within(banner).getByRole("tab", { name: "Tous" }).getBoundingClientRect().right);
        await expect(search.getBoundingClientRect().right).toBeLessThan(add.getBoundingClientRect().left);
    },
};
/** Bandeau de la page sous la barre du haut : filtres et actions du contenu (D-533). */
export const BandeauDeLaPage = {
    render: () => (_jsx("div", { className: "fixed inset-0", children: _jsx(AppShell, { pageTitle: "Conteneurs", search: _jsx(SearchInput, { label: "les conteneurs", onChange: () => { } }), contentBar: _jsx(Button, { size: "sm", children: "Tous les conteneurs" }), contentBarActions: _jsx(IconButton, { icon: _jsx(Plus, {}), label: "Ajouter" }), sidebar: _jsx(Sidebar, { selectedId: "c", onSelectionChange: () => { }, account: _jsx(Sidebar.Account, { name: "Camille Martin", onSettings: () => { } }), children: _jsx(Sidebar.Item, { id: "c", icon: _jsx(Doc, {}), label: "Conteneurs" }) }), children: _jsx("div", { className: "p-3", children: "Liste des conteneurs." }) }) })),
    play: async () => {
        const band = body().getByRole("toolbar", { name: "Outils de la page" });
        const add = within(band).getByRole("button", { name: "Ajouter" });
        await expect(add).toBeVisible();
        // Les actions se calent à droite du bandeau, les filtres restent à gauche (D-553).
        const filter = within(band).getByRole("button", { name: "Tous les conteneurs" });
        await expect(add.getBoundingClientRect().right).toBeGreaterThan(band.getBoundingClientRect().right - 16);
        await expect(filter.getBoundingClientRect().left).toBeLessThan(band.getBoundingClientRect().left + 16);
        // Sous la barre du haut, hors d'elle.
        await expect(within(body().getAllByRole("banner")[0]).queryByRole("button", { name: "Ajouter" })).toBeNull();
    },
};
