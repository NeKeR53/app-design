import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ActionBar, arrangeActions } from "./ActionBar";
import { ArrowDown, Check, ListDetail, Plus, Search, Settings, X } from "../../icons";
const meta = {
    title: "Patterns/ActionBar",
    component: ActionBar,
    parameters: { layout: "padded" },
};
export default meta;
const body = () => within(document.body);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* Icônes internes de Socle, pour la démo seulement : une app passe ses propres icônes (D-011). */
const pageActions = () => [
    { id: "new", label: "Nouveau document", icon: _jsx(Plus, {}), primary: true, shortcut: "Mod+N", onPress: fn() },
    { id: "export", label: "Exporter en CSV", icon: _jsx(ArrowDown, {}), onPress: () => wait(300) },
    { id: "search", label: "Rechercher", icon: _jsx(Search, {}), shortcut: "Mod+F", onPress: fn() },
    { id: "settings", label: "Réglages de la liste", icon: _jsx(Settings, {}), onPress: fn() },
    { id: "import", label: "Importer un fichier…", onPress: fn() },
    {
        id: "purge",
        label: "Supprimer les archivés",
        danger: true,
        confirm: { title: "Supprimer les 12 documents archivés ?", message: "Cette action est définitive." },
        onPress: fn(),
    },
];
/** Mêmes actions, l'action principale sans icône : à texte dans la barre du haut (D-220). */
const textPrimary = () => pageActions().map((a) => (a.primary ? { id: a.id, label: a.label, primary: true, ...(a.onPress ? { onPress: a.onPress } : {}) } : a));
const rowActions = (name) => [
    { id: "edit", label: "Modifier", icon: _jsx(ListDetail, {}), onPress: fn() },
    { id: "done", label: "Terminer", icon: _jsx(Check, {}), onPress: fn() },
    { id: "dup", label: "Dupliquer", onPress: fn() },
    { id: "del", label: "Supprimer", icon: _jsx(X, {}), danger: true, confirm: `Supprimer le document « ${name} » ?`, onPress: fn() },
];
const Row = ({ zone, label, actions, subject }) => (_jsxs("div", { className: "flex min-h-(--bar-h) items-center gap-3 border-b border-line", children: [_jsx("code", { className: "w-20 shrink-0 text-sm text-fg-3", children: zone }), _jsx("span", { className: "min-w-0 flex-1 truncate", children: label }), _jsx(ActionBar, { zone: zone, actions: actions, ...(subject ? { subject } : {}) })] }));
/** Les mêmes données, rangées selon chaque zone (D-111 à D-114). */
export const Zones = {
    render: () => (_jsxs("div", { className: "max-w-3xl", children: [_jsx(Row, { zone: "topbar", label: "Barre du haut : l'action principale \u00E0 ic\u00F4ne reste une ic\u00F4ne", actions: pageActions() }), _jsx(Row, { zone: "topbar", label: "Barre du haut : l'action principale sans ic\u00F4ne est \u00E0 texte", actions: textPrimary() }), _jsx(Row, { zone: "header", label: "En-t\u00EAte : 3 ic\u00F4nes, \u00AB \u2026 \u00BB, bouton principal", actions: pageActions() }), _jsx(Row, { zone: "toolbar", label: "Barre d'outils : 2 s\u00E9lectionn\u00E9s", actions: pageActions() }), _jsx(Row, { zone: "section", label: "Section : 2 ic\u00F4nes, bouton secondaire", actions: pageActions() }), _jsx(Row, { zone: "row", label: "Rapport trimestriel des ventes", actions: rowActions("Rapport trimestriel des ventes"), subject: "Rapport trimestriel des ventes" }), _jsxs("div", { className: "grid place-items-center gap-2 py-8 text-fg-2", children: [_jsx("span", { children: "Aucun document" }), _jsx(ActionBar, { zone: "empty", actions: pageActions() })] })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const [topbar, topbarText, header, toolbar, section, row] = c.getAllByRole("group");
        // Barre du haut : aucune action à texte, l'action principale est la première icône (D-112).
        const topButtons = within(topbar).getAllByRole("button");
        await expect(topButtons.map((b) => b.getAttribute("aria-label"))).toEqual(["Nouveau document", "Exporter en CSV", "Rechercher", "Plus d'actions"]);
        // Barre du haut, principale sans icône : bouton à texte tout à droite (D-220).
        const textButtons = within(topbarText).getAllByRole("button");
        await expect(textButtons.at(-1)).toHaveTextContent("Nouveau document");
        await expect(textButtons.at(-2)).toHaveAccessibleName("Plus d'actions");
        // En-tête : icônes, « … », puis le bouton principal à droite (D-111).
        const headerButtons = within(header).getAllByRole("button");
        await expect(headerButtons.at(-1)).toHaveTextContent("Nouveau document");
        await expect(headerButtons.at(-2)).toHaveAccessibleName("Plus d'actions");
        await expect(headerButtons).toHaveLength(5);
        await expect(within(toolbar).getAllByRole("button")).toHaveLength(5);
        // Section : deux icônes au plus (D-113).
        await expect(within(section).getAllByRole("button")).toHaveLength(4);
        // Ligne : une icône, puis « … » (D-114) ; le groupe porte l'objet.
        await expect(row).toHaveAccessibleName("Actions sur Rapport trimestriel des ventes");
        await expect(within(row).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Modifier", "Plus d'actions"]);
        // État vide : le bouton principal seul.
        await expect(c.getAllByRole("button", { name: "Nouveau document" })).toHaveLength(6);
    },
};
/** La règle seule : principale unique, danger jamais en icône, petit écran (D-111, D-117). */
export const Regle = {
    render: () => _jsxs("p", { className: "text-fg-2", children: ["Test de la fonction ", _jsx("code", { children: "arrangeActions" }), "."] }),
    play: async () => {
        const ids = (list) => list.map((a) => a.id);
        const actions = [
            { id: "a", label: "A", icon: _jsx(Plus, {}), primary: true, onPress: fn() },
            { id: "b", label: "B", icon: _jsx(Plus, {}), primary: true, onPress: fn() },
            { id: "d", label: "D", icon: _jsx(X, {}), danger: true, primary: true, onPress: fn() },
            { id: "h", label: "H", icon: _jsx(Plus, {}), isHidden: true, onPress: fn() },
            { id: "t", label: "T", onPress: fn() },
        ];
        const header = arrangeActions(actions, "header");
        await expect(header.primary?.id).toBe("a");
        await expect(ids(header.icons)).toEqual(["b"]);
        await expect(ids(header.menu)).toEqual(["t"]);
        await expect(ids(header.danger)).toEqual(["d"]);
        // Petit écran : les icônes passent dans « … », la principale reste (D-117).
        const narrow = arrangeActions(actions, "header", { narrow: true });
        await expect(narrow.primary?.id).toBe("a");
        await expect(ids(narrow.icons)).toEqual([]);
        await expect(ids(narrow.menu)).toEqual(["b", "t"]);
        // Barre du haut étroite : la principale reste une icône.
        await expect(ids(arrangeActions(actions, "topbar", { narrow: true }).icons)).toEqual(["a"]);
        // Principale sans icône en barre du haut : bouton à texte (D-220).
        const noIcon = arrangeActions([{ id: "p", label: "P", primary: true, onPress: fn() }, ...actions.slice(1)], "topbar");
        await expect(noIcon.primary?.id).toBe("p");
        await expect(ids(noIcon.icons)).toEqual(["b"]);
        await expect(ids(noIcon.menu)).toEqual(["t"]);
        // Place qui manque (D-221) : les icônes partent depuis la fin, avant les autres entrées de « … » ;
        // puis le bouton à texte passe en tête de « … ».
        const many = [
            { id: "p", label: "P", primary: true, onPress: fn() },
            { id: "i1", label: "I1", icon: _jsx(Plus, {}), onPress: fn() },
            { id: "i2", label: "I2", icon: _jsx(Plus, {}), onPress: fn() },
            { id: "t", label: "T", onPress: fn() },
        ];
        const one = arrangeActions(many, "topbar", { fit: { icons: 1, primary: true } });
        await expect(ids(one.icons)).toEqual(["i1"]);
        await expect(ids(one.menu)).toEqual(["i2", "t"]);
        await expect(one.primary?.id).toBe("p");
        const none = arrangeActions(many, "topbar", { fit: { icons: 0, primary: false } });
        await expect(none.primary).toBeUndefined();
        await expect(ids(none.menu)).toEqual(["p", "i1", "i2", "t"]);
        // Ligne avec deux actions à icône seulement : deux icônes, sans « … » (D-114).
        const two = arrangeActions(actions.slice(0, 2), "row");
        await expect(two.primary).toBeUndefined();
        await expect(ids(two.icons)).toEqual(["a", "b"]);
        await expect(two.menu.length + two.danger.length).toBe(0);
        // État vide : la principale seule.
        await expect(arrangeActions(actions, "empty")).toEqual({ primary: actions[0], icons: [], menu: [], danger: [] });
    },
};
/** `isHidden` retire l'action ; `isDisabled` la garde à sa place. */
export const Etats = {
    render: () => (_jsx(ActionBar, { zone: "header", actions: [
            { id: "new", label: "Nouveau document", primary: true, isDisabled: true, onPress: fn() },
            { id: "export", label: "Exporter en CSV", icon: _jsx(ArrowDown, {}), isDisabled: true, onPress: fn() },
            { id: "done", label: "Terminer", icon: _jsx(Check, {}), isHidden: true, onPress: fn() },
        ] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: "Exporter en CSV" })).toBeDisabled();
        await expect(c.getByRole("button", { name: "Nouveau document" })).toBeDisabled();
        await expect(c.queryByRole("button", { name: "Terminer" })).toBeNull();
    },
};
/** « … » : actions sans icône et en trop, un trait, puis les actions danger en rouge (D-115). */
export const MenuPlusDActions = {
    name: "Menu",
    render: () => _jsx(ActionBar, { zone: "header", actions: pageActions() }),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Plus d'actions" }));
        const menu = await waitFor(() => body().getByRole("menu"));
        const items = within(menu).getAllByRole("menuitem");
        await expect(items.map((i) => i.textContent)).toEqual(["Importer un fichier…", "Supprimer les archivés"]);
        await expect(within(menu).getAllByRole("separator")).toHaveLength(1);
        await expect(items.at(-1).className).toMatch(/text-danger/);
        await userEvent.keyboard("{Escape}");
    },
};
/** Une action danger demande confirmation ; « Annuler » n'appelle pas `onPress` (D-115). */
export const Confirmation = {
    render: (args) => _jsx(ActionBar, { ...args }),
    args: {
        zone: "row",
        subject: "Rapport trimestriel",
        actions: [
            { id: "edit", label: "Modifier", icon: _jsx(ListDetail, {}), onPress: fn() },
            { id: "del", label: "Supprimer", danger: true, confirm: "Supprimer le document « Rapport trimestriel » ?", onPress: fn() },
        ],
    },
    play: async ({ canvasElement, args }) => {
        const del = args.actions[1];
        const more = within(canvasElement).getByRole("button", { name: "Plus d'actions" });
        // Annuler : la modale de confirmation de Socle (D-127) se ferme, l'action ne part pas.
        await userEvent.click(more);
        await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: "Supprimer" })));
        const dialog = await waitFor(() => body().getByRole("alertdialog"));
        await expect(within(dialog).getByText("Supprimer le document « Rapport trimestriel » ?")).toBeInTheDocument();
        await userEvent.click(within(dialog).getByRole("button", { name: "Annuler" }));
        await waitFor(() => expect(body().queryByRole("alertdialog")).not.toBeInTheDocument());
        await expect(del.onPress).not.toHaveBeenCalled();
        // Confirmer : l'action part une fois.
        await userEvent.click(more);
        await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: "Supprimer" })));
        const again = await waitFor(() => body().getByRole("alertdialog"));
        await userEvent.click(within(again).getByRole("button", { name: "Supprimer" }));
        await waitFor(() => expect(del.onPress).toHaveBeenCalledTimes(1));
    },
};
/** Une promesse met le bouton en attente ; un second clic est ignoré ; `onDone` ensuite (D-116, D-118). */
export const Attente = {
    render: (args) => _jsx(ActionBar, { ...args }),
    args: {
        zone: "header",
        onDone: fn(),
        actions: [
            { id: "export", label: "Exporter en CSV", icon: _jsx(ArrowDown, {}), onPress: fn(() => wait(400)) },
            { id: "save", label: "Publier", primary: true, onPress: fn(() => wait(400)) },
        ],
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const exportBtn = c.getByRole("button", { name: "Exporter en CSV" });
        await userEvent.click(exportBtn);
        await waitFor(() => expect(exportBtn).toHaveAttribute("data-pending", "true"));
        await userEvent.click(exportBtn);
        await expect(args.actions[0].onPress).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(exportBtn).not.toHaveAttribute("data-pending", "true"), { timeout: 2000 });
        await expect(args.onDone).toHaveBeenCalledWith(args.actions[0]);
        const publish = c.getByRole("button", { name: /Publier/ });
        await userEvent.click(publish);
        await waitFor(() => expect(publish).toHaveAttribute("data-pending", "true"));
        await waitFor(() => expect(args.onDone).toHaveBeenCalledTimes(2), { timeout: 2000 });
    },
};
/** Une erreur, levée ou rejetée, est rendue à `onError` ; l'action redevient disponible (D-116). */
export const Erreur = {
    render: (args) => _jsx(ActionBar, { ...args }),
    args: {
        zone: "section",
        onError: fn(),
        onDone: fn(),
        actions: [
            { id: "sync", label: "Synchroniser", icon: _jsx(ArrowDown, {}), onPress: () => wait(100).then(() => Promise.reject(new Error("Service indisponible"))) },
            { id: "add", label: "Ajouter", primary: true, onPress: () => { throw new Error("Refusé"); } },
        ],
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Synchroniser" }));
        await waitFor(() => expect(args.onError).toHaveBeenCalledWith(args.actions[0], expect.objectContaining({ message: "Service indisponible" })));
        await waitFor(() => expect(c.getByRole("button", { name: "Synchroniser" })).not.toHaveAttribute("data-pending", "true"));
        await userEvent.click(c.getByRole("button", { name: "Ajouter" }));
        await expect(args.onError).toHaveBeenCalledWith(args.actions[1], expect.objectContaining({ message: "Refusé" }));
        await expect(args.onDone).not.toHaveBeenCalled();
    },
};
/** Sous 640 px, les icônes de l'en-tête passent dans « … » ; l'action principale reste (D-117). */
export const PetitEcran = {
    render: () => _jsx(ActionBar, { zone: "header", actions: pageActions() }),
    globals: { viewport: { value: "mobile1" } },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: /Nouveau document/ })).toBeVisible();
        if (window.matchMedia("(max-width: 640px)").matches) {
            await expect(c.queryByRole("button", { name: "Exporter en CSV" })).toBeNull();
            await userEvent.click(c.getByRole("button", { name: "Plus d'actions" }));
            await waitFor(() => expect(body().getByRole("menuitem", { name: "Exporter en CSV" })).toBeInTheDocument());
            await userEvent.keyboard("{Escape}");
        }
    },
};
/** `disabledReason` : bouton, bouton-icône et entrée de « … » restent focusables ; un clic ne lance rien. */
export const InactiveAvecRaison = {
    render: (args) => _jsx(ActionBar, { ...args }),
    args: {
        zone: "header",
        actions: [
            { id: "export", label: "Exporter en CSV", icon: _jsx(ArrowDown, {}), onPress: fn(), disabledReason: "Aucune ligne à exporter." },
            { id: "import", label: "Importer un fichier…", onPress: fn(), disabledReason: "Import réservé aux éditeurs." },
            { id: "save", label: "Publier", primary: true, onPress: fn(), disabledReason: "Complétez le titre pour publier." },
        ],
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const [exp, imp, save] = args.actions;
        const icon = c.getByRole("button", { name: "Exporter en CSV" });
        await expect(icon).toHaveAttribute("aria-disabled", "true");
        await expect(icon).toHaveAccessibleDescription("Aucune ligne à exporter.");
        const publish = c.getByRole("button", { name: "Publier" });
        await expect(publish).toHaveAccessibleDescription("Complétez le titre pour publier.");
        await userEvent.click(icon);
        await userEvent.click(publish);
        publish.focus();
        await expect(publish).toHaveFocus();
        await userEvent.click(c.getByRole("button", { name: "Plus d'actions" }));
        const item = await waitFor(() => body().getByRole("menuitem", { name: "Importer un fichier…" }));
        await expect(item).toHaveAccessibleDescription("Import réservé aux éditeurs.");
        await userEvent.click(item);
        await expect(body().getByRole("menu")).toBeInTheDocument();
        await userEvent.keyboard("{Escape}");
        await expect(exp.onPress).not.toHaveBeenCalled();
        await expect(imp.onPress).not.toHaveBeenCalled();
        await expect(save.onPress).not.toHaveBeenCalled();
    },
};
/** Une action lancée depuis « … » : le bouton « … » montre l'attente et ignore les clics (D-116). */
export const AttenteMenu = {
    name: "Attente depuis « … »",
    render: (args) => _jsx(ActionBar, { ...args }),
    args: {
        zone: "header",
        onDone: fn(),
        actions: [{ id: "import", label: "Importer un fichier…", onPress: fn(() => wait(500)) }],
    },
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const more = c.getByRole("button", { name: "Plus d'actions" });
        await userEvent.click(more);
        await userEvent.click(await waitFor(() => body().getByRole("menuitem", { name: "Importer un fichier…" })));
        await waitFor(() => expect(more).toHaveAttribute("data-pending", "true"));
        await expect(more).toHaveAttribute("aria-disabled", "true");
        await expect(within(more).getByRole("progressbar")).toBeInTheDocument();
        // Pendant l'attente, un clic n'ouvre pas le menu.
        await userEvent.click(more);
        await expect(body().queryByRole("menu")).toBeNull();
        await waitFor(() => expect(more).not.toHaveAttribute("data-pending"), { timeout: 2000 });
        await expect(args.onDone).toHaveBeenCalledTimes(1);
        await expect(args.actions[0].onPress).toHaveBeenCalledTimes(1);
    },
};
const refresh = fn();
const openFolder = fn();
const normed = (isRefreshing = false) => [
    // En barre d'outils, trois icônes au plus : la quatrième action passe dans « Plus d'actions » (D-111).
    { id: "refresh", kind: "refresh", label: "Actualiser", onPress: refresh, isRefreshing },
    { id: "copy", kind: "copy", label: "Copier l'adresse", copyValue: "https://exemple.fr/api" },
    { id: "editor", kind: "openEditor", label: "Ouvrir le dossier dans l'éditeur", disabledReason: "Choisissez un éditeur dans les réglages" },
    { id: "folder", kind: "openFolder", label: "Ouvrir le dossier dans l'explorateur", onPress: openFolder },
];
/**
 * Actions normées (D-499) : le socle donne l'icône et le raccourci. `refresh` répond à F5 et Mod+R tant que la barre
 * est affichée ; `copy` copie `copyValue` puis dit « Copié » pendant 2 s ; une ouverture impossible garde sa raison.
 */
export const ActionsNormees = {
    beforeEach: () => {
        refresh.mockClear();
        const original = navigator.clipboard;
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: fn().mockResolvedValue(undefined) } });
        return () => Object.defineProperty(navigator, "clipboard", { configurable: true, value: original });
    },
    render: () => _jsx(ActionBar, { zone: "toolbar", subject: "le composant", actions: normed() }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("button", { name: "Actualiser" })).toHaveAttribute("aria-keyshortcuts", "F5");
        await userEvent.keyboard("{F5}");
        await expect(refresh).toHaveBeenCalledTimes(1);
        await userEvent.click(c.getByRole("button", { name: "Copier l'adresse" }));
        await expect(navigator.clipboard.writeText).toHaveBeenCalledWith("https://exemple.fr/api");
        await waitFor(() => expect(c.getByRole("button", { name: "Copié" })).toBeVisible());
        await waitFor(() => expect(c.getByRole("button", { name: "Copier l'adresse" })).toBeVisible(), { timeout: 3000 });
        await expect(c.getByRole("button", { name: "Ouvrir le dossier dans l'éditeur" })).toHaveAttribute("aria-disabled", "true");
    },
};
/** Relecture en cours : l'action `refresh` montre l'attente et ignore F5. */
export const ActualisationEnCours = {
    beforeEach: () => {
        refresh.mockClear();
    },
    render: () => _jsx(ActionBar, { zone: "toolbar", actions: normed(true) }),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole("button", { name: /^Actualiser/ })).toHaveAttribute("aria-disabled", "true");
        await userEvent.keyboard("{F5}");
        await expect(refresh).not.toHaveBeenCalled();
    },
};
