import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../../components/Button/Button";
import { Drawer, PropertyRow } from "./Drawer";
import { TextInput } from "../../components/TextInput/TextInput";
import { DetailPanel } from "../../index";
import { Copy } from "../../../.storybook/story-icons";
const svg = (d) => () => (_jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": true, children: _jsx("path", { d: d }) }));
const Pencil = svg("M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z");
const Download = svg("M12 3v12m0 0-4-4m4 4 4-4M4 21h16");
const Plus = svg("M12 5v14M5 12h14");
const meta = {
    title: "Patterns/Drawer",
    component: Drawer,
    parameters: { layout: "padded" },
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.startsWith("storybook:detail"))
                localStorage.removeItem(k);
    },
};
export default meta;
export function DemoDetail() {
    const [pub, setPub] = useState(false);
    return (_jsxs(Drawer, { children: [_jsxs(Drawer.Section, { id: "props", title: "Propri\u00E9t\u00E9s", children: [_jsx(Drawer.Row, { label: "Statut", value: "En relecture" }), _jsx(Drawer.Row, { label: "Responsable", value: "Camille Martin" }), _jsx(Drawer.Row, { label: "\u00C9ch\u00E9ance", value: "", action: { type: "link", label: "Modifier", onPress: () => { } } }), _jsx(Drawer.Row, { label: "\u00C9tiquettes", value: "Ventes, R\u00E9gion Sud-Ouest, Trimestriel" })] }), _jsxs(Drawer.Section, { id: "share", title: "Partage", children: [_jsx(Drawer.Row, { label: "Lien public", value: pub ? "Activé" : "Désactivé", action: { type: "switch", isSelected: pub, onChange: setPub } }), _jsx(Drawer.Row, { label: "Identifiant", value: "DOC-2026-0412", icon: _jsx(Copy, {}), action: { type: "icon", icon: _jsx(Copy, {}), label: "Copier l'identifiant", onPress: () => { } } }), _jsx(Drawer.Row, { label: "Acc\u00E8s", value: "3 personnes" })] }), _jsx(Drawer.Section, { id: "files", title: "Fichiers", footer: _jsx(Button, { size: "sm", children: "Exporter l'historique" }), children: _jsx(Drawer.Row, { label: "Pi\u00E8ces jointes", value: "2 fichiers", details: _jsxs("ul", { className: "m-0 list-none p-0", children: [_jsx("li", { children: "synthese.pdf \u2014 1,8 Mo" }), _jsx("li", { children: "annexes.xlsx \u2014 2,4 Mo" })] }) }) })] }));
}
export const ParDefaut = { render: () => _jsx("div", { className: "w-[300px] border border-line", children: _jsx(DemoDetail, {}) }) };
export const Vide = { render: () => _jsx("div", { className: "w-[300px] border border-line", children: _jsx(Drawer, {}) }) };
/** Un réglage s'applique tout de suite (D-007) ; valeur vide « — » ; icônes alignées par section (D-057). */
export const ActionImmediate = {
    render: ParDefaut.render,
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("switch", { name: "Lien public" }));
        await expect(c.getByText("Activé")).toBeVisible();
        await expect(c.getByText("—")).toBeVisible();
        const lab = (t) => c.getByText(t, { selector: "dt" }).getBoundingClientRect().left;
        await expect(lab("Accès")).toBe(lab("Identifiant"));
    },
};
/** Sections repliables, état mémorisé (D-061). */
export const Sections = {
    render: ParDefaut.render,
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: /Propriétés/ }));
        await waitFor(() => expect(c.queryByText("Camille Martin")).toBeNull());
        await expect(localStorage.getItem("storybook:detail:sections")).toContain('"props":true');
    },
};
/** En-tête de section en accordéon (APG) : bouton dans un titre de niveau 3, relié au contenu par `aria-controls`. */
export const SectionsAccordeon = {
    render: ParDefaut.render,
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const heading = c.getByRole("heading", { level: 3, name: /Propriétés/ });
        const button = within(heading).getByRole("button", { name: /Propriétés/ });
        const body = document.getElementById(button.getAttribute("aria-controls") ?? "");
        await expect(body).not.toBeNull();
        await expect(body).toContainElement(c.getByText("Camille Martin"));
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-expanded", "false");
        await waitFor(() => expect(body).not.toBeVisible());
        await expect(document.getElementById(button.getAttribute("aria-controls"))).toBe(body);
    },
};
/** Ligne qui s'ouvre sur place (D-060). */
export const LigneDepliable = {
    render: ParDefaut.render,
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const row = c.getByRole("button", { name: /Pièces jointes/ });
        await expect(row).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(row);
        await expect(row).toHaveAttribute("aria-expanded", "true");
        await expect(c.getByText(/synthese.pdf/)).toBeVisible();
    },
};
/* ---------- Forme déclarative (D-180 à D-185) ---------- */
const CLIENT = {
    nom: "Atelier Lemoine et fils, menuiserie",
    ville: "Nantes · client depuis 2019",
    encours: 12480,
    debut: "2019-03-14",
    mail: "contact@lemoine.example",
    fax: "",
    code: "CLI-00412",
    tags: ["Bois", "Grands comptes"],
    notes: "",
};
function clientPanel(log = () => { }) {
    const actions = [
        { id: "edit", label: "Modifier", icon: _jsx(Pencil, {}), onPress: () => log("Modifier") },
        { id: "pdf", label: "Exporter en PDF", icon: _jsx(Download, {}), onPress: () => new Promise((r) => setTimeout(r, 50)).then(() => log("Exporter en PDF")) },
        { id: "mail", label: "Envoyer un courriel", onPress: () => log("Envoyer un courriel") },
        { id: "del", label: "Supprimer le client", danger: true, onPress: () => log("Supprimer") },
    ];
    return {
        header: { title: CLIENT.nom, subtitle: CLIENT.ville, status: { label: "Actif", tone: "success" }, actions },
        sections: [
            {
                id: "infos",
                title: "Informations",
                fields: [
                    { label: "Encours", value: CLIENT.encours, type: "money" },
                    { label: "Client depuis", value: CLIENT.debut, type: "date" },
                    { label: "Courriel", value: CLIENT.mail, type: "email" },
                    { label: "Fax", value: CLIENT.fax, hideEmpty: true },
                    { label: "Code", value: CLIENT.code, type: "code", action: { type: "icon", icon: _jsx(Copy, {}), label: "Copier le code", onPress: () => log("Copier") } },
                    { label: "Étiquettes", value: CLIENT.tags, type: "tags" },
                    { label: "Relance", value: null },
                ],
            },
            {
                id: "histo",
                title: "Historique",
                summary: { label: "2 en retard", tone: "warning" },
                actions: [{ id: "add", label: "Ajouter une facture", icon: _jsx(Plus, {}), onPress: () => log("Ajouter une facture") }],
                fields: [
                    { label: "F-2026-118", value: "1 200,00 € · échue le 2 nov." },
                    { label: "F-2026-131", value: "860,00 € · échue le 15 nov." },
                ],
            },
            { id: "notes", title: "Notes", content: CLIENT.notes, empty: "Aucune note", defaultCollapsed: true },
            { id: "desc", title: "Description", content: "Atelier familial.\nTrois sites en Loire-Atlantique." },
        ],
    };
}
const frame = (node) => _jsx("div", { className: "h-[560px] w-[320px] overflow-auto border border-line", children: node });
export const Declaratif = {
    render: () => frame(_jsx(Drawer, { ...clientPanel() })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { level: 2, name: CLIENT.nom })).toBeVisible();
        await expect(c.getByText("Actif")).toBeVisible();
        await expect(c.getByText("Nantes · client depuis 2019")).toBeVisible();
        // hideEmpty retire « Fax » ; une valeur vide sans hideEmpty affiche « — ».
        await expect(c.queryByText("Fax")).toBeNull();
        await expect(c.getByText("Relance", { selector: "dt" })).toBeVisible();
        // Valeurs typées, rendues par FormattedValue (D-182).
        await expect(c.getByText(/12\s480,00\s€/)).toBeVisible();
        await expect(c.getByText("14 mars 2019")).toBeVisible();
        await expect(c.getByRole("link", { name: new RegExp(CLIENT.mail) })).toHaveAttribute("href", `mailto:${CLIENT.mail}`);
        // Étiquettes : un TagGroup de lecture nommé par le libellé du champ, pas un texte « a, b » (D-433).
        const tags = c.getByRole("grid", { name: "Étiquettes" });
        await expect(within(tags).getAllByRole("row").map((r) => r.textContent)).toEqual(["Bois", "Grands comptes"]);
        // Section sans champ ni contenu : texte vide ; texte libre : paragraphe.
        await expect(c.getByText(/Trois sites/)).toBeVisible();
        await expect(c.getByRole("button", { name: /Notes/ })).toHaveAttribute("aria-expanded", "false");
    },
};
export const DeclaratifActions = {
    render: function Render() {
        const [done, setDone] = useState([]);
        return (_jsxs("div", { children: [frame(_jsx(Drawer, { ...clientPanel(), onActionDone: (a) => setDone((d) => [...d, a.label]) })), _jsx("p", { className: "mt-2 text-sm text-fg-2", "data-testid": "done", children: done.join(" | ") })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const head = c.getByRole("group", { name: `Actions sur ${CLIENT.nom}` });
        // Zone section : 2 icônes au plus, le reste dans « … ».
        await expect(within(head).getByRole("button", { name: "Modifier" })).toBeVisible();
        await expect(within(head).getByRole("button", { name: "Exporter en PDF" })).toBeVisible();
        await expect(within(head).getByRole("button", { name: "Plus d'actions" })).toBeVisible();
        await userEvent.click(within(head).getByRole("button", { name: "Exporter en PDF" }));
        await waitFor(() => expect(c.getByTestId("done")).toHaveTextContent("Exporter en PDF"));
        const sec = c.getByRole("group", { name: "Actions sur Historique" });
        await userEvent.click(within(sec).getByRole("button", { name: "Ajouter une facture" }));
        await waitFor(() => expect(c.getByTestId("done")).toHaveTextContent("Ajouter une facture"));
    },
};
export const DeclaratifReplie = {
    render: () => frame(_jsx(Drawer, { ...clientPanel() })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const notes = c.getByRole("button", { name: /Notes/ });
        await expect(c.queryByText("Aucune note")).toBeNull();
        await userEvent.click(notes);
        await expect(c.getByText("Aucune note")).toBeVisible();
        await expect(localStorage.getItem("storybook:detail:sections")).toContain('"notes":false');
        // Le résumé reste lisible, section repliée.
        await userEvent.click(c.getByRole("button", { name: /Historique/ }));
        await waitFor(() => expect(c.queryByText("F-2026-118")).toBeNull());
        await expect(c.getByText("2 en retard")).toBeVisible();
    },
};
function EtatsDemo() {
    const [state, setState] = useState("loading");
    const data = clientPanel();
    const props = state === "loading" ? { isLoading: true } :
        state === "error" ? { hasError: true, onRetry: () => setState("reload") } :
            state === "notfound" ? { isNotFound: true } :
                state === "empty" ? { emptyMessage: "Aucun client sélectionné." } :
                    state === "reload" ? { ...data, isLoading: true } :
                        { ...data, hasError: true, onRetry: () => setState("reload") };
    return (_jsxs("div", { children: [_jsx("div", { className: "mb-2 flex flex-wrap gap-1", children: ["loading", "error", "notfound", "empty", "reload", "stale"].map((s) => (_jsx(Button, { size: "sm", onPress: () => setState(s), children: s }, s))) }), frame(_jsx(Drawer, { ...props }))] }));
}
export const DeclaratifEtats = {
    render: () => _jsx(EtatsDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await waitFor(() => expect(c.getByRole("status", { name: "Chargement…" })).toBeInTheDocument());
        await userEvent.click(c.getByRole("button", { name: "error" }));
        await expect(c.getByRole("alert")).toHaveTextContent("Impossible de charger le détail");
        await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
        // Rechargement avec données : barre fine, données gardées.
        await expect(c.getByRole("progressbar")).toBeInTheDocument();
        await expect(c.getByRole("heading", { level: 2, name: CLIENT.nom })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "stale" }));
        await expect(c.getByRole("alert")).toHaveTextContent("Le détail n'a pas pu être mis à jour.");
        await expect(c.getByRole("heading", { level: 2, name: CLIENT.nom })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "notfound" }));
        await expect(c.getByText("Élément introuvable")).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "empty" }));
        await expect(c.getByText("Aucun client sélectionné.")).toBeVisible();
    },
};
/** Ancien nom déprécié (D-336) : `DetailPanel` et ses parties restent utilisables jusqu'à 2.0.0. */
export const AncienNom = {
    render: () => (_jsx("div", { className: "w-[300px] border border-line", children: _jsx(DetailPanel, { children: _jsx(DetailPanel.Section, { id: "props", title: "Propri\u00E9t\u00E9s", children: _jsx(DetailPanel.Row, { label: "Statut", value: "En relecture" }) }) }) })),
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByText("En relecture")).toBeVisible();
    },
};
/** Accès refusé (`isForbidden`) : cadenas, « Vous n'avez pas accès à cet élément », « Demander l'accès » ; aucune donnée montrée (D-351). */
export const AccesRefuse = {
    render: () => {
        const [asked, setAsked] = useState(false);
        return (_jsxs("div", { children: [_jsx("output", { "data-testid": "asked", children: String(asked) }), frame(_jsx(Drawer, { isForbidden: true, header: { title: "Contrat secret" }, onRequestAccess: () => setAsked(true) }))] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("heading", { name: "Vous n'avez pas accès à cet élément" })).toBeVisible();
        await expect(c.getByText("Demandez l'accès à un administrateur.")).toBeVisible();
        await expect(c.queryByText("Contrat secret")).toBeNull();
        await expect(canvasElement.querySelector('[data-variant="forbidden"] svg')).not.toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Demander l'accès" }));
        await waitFor(() => expect(c.getByTestId("asked").textContent).toBe("true"));
    },
};
/** Sections rangées par l'utilisateur : poignée au survol, flèches au clavier, ordre mémorisé (D-399). */
function Rangement({ shown = true }) {
    const sections = [
        { id: "plan", title: "Plan", content: "Trois étapes." },
        { id: "modifs", title: "Modifications", content: "Deux fichiers." },
        { id: "notes", title: "Notes", content: "Rien à signaler." },
    ];
    return shown ? (_jsx("div", { className: "w-[300px] border border-line", children: _jsx(Drawer, { header: { title: "Conversation" }, sections: sections, reorderable: true, orderKey: "rangement" }) })) : (_jsx("p", { children: "Ferm\u00E9" }));
}
export const SectionsRangees = {
    render: function Render() {
        const [shown, setShown] = useState(true);
        return (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => setShown((v) => !v), children: "Basculer" }), _jsx(Rangement, { shown: shown })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const titles = () => c.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
        await expect(titles()).toEqual(["Plan", "Modifications", "Notes"]);
        const handle = c.getByRole("button", { name: /^Déplacer la section Modifications/ });
        handle.focus();
        await userEvent.keyboard("{ArrowUp}");
        await waitFor(() => expect(titles()).toEqual(["Modifications", "Plan", "Notes"]));
        await expect(c.getByRole("status")).toHaveTextContent("Section Modifications déplacée en position 1 sur 3");
        // Fermé puis rouvert : l'ordre choisi est gardé.
        await userEvent.click(c.getByRole("button", { name: "Basculer" }));
        await userEvent.click(c.getByRole("button", { name: "Basculer" }));
        await waitFor(() => expect(titles()).toEqual(["Modifications", "Plan", "Notes"]));
    },
};
const onSave = fn();
const onCancelForm = fn();
function FormDrawer({ dirty = true }) {
    return (_jsx("div", { className: "w-[400px] border border-line", children: _jsx(Drawer, { form: { onSubmit: onSave, onCancel: onCancelForm, submitLabel: "Enregistrer", isDirty: dirty }, children: _jsx(Drawer.Section, { id: "f-general", title: "G\u00E9n\u00E9ral", children: _jsx(TextInput, { label: "Nom", defaultValue: "Atlas" }) }) }) }));
}
/** Mode formulaire (D-509) : pied collé en bas, Mod+Entrée envoie, Échap demande avant de perdre la saisie. */
export const FormulaireDansLePanneau = {
    beforeEach: () => {
        onSave.mockClear();
        onCancelForm.mockClear();
    },
    render: () => _jsx(FormDrawer, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("textbox", { name: /^Nom/ }));
        await userEvent.keyboard("{Control>}{Enter}{/Control}");
        await expect(onSave).toHaveBeenCalledTimes(1);
        await userEvent.click(c.getByRole("button", { name: "Enregistrer" }));
        await expect(onSave).toHaveBeenCalledTimes(2);
        await userEvent.click(c.getByRole("textbox", { name: /^Nom/ }));
        await userEvent.keyboard("{Escape}");
        const dlg = await waitFor(() => within(document.body).getByRole("alertdialog"));
        await expect(onCancelForm).not.toHaveBeenCalled();
        await userEvent.click(within(dlg).getAllByRole("button").at(-1));
        await waitFor(() => expect(onCancelForm).toHaveBeenCalledTimes(1));
    },
};
/** Tout replier (D-510) : dès 3 sections, en haut du panneau ; le libellé suit l'état. */
export const ToutReplier = {
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.endsWith("detail:sections"))
                localStorage.removeItem(k);
    },
    render: () => (_jsx("div", { className: "w-[400px] border border-line", children: _jsxs(Drawer, { children: [_jsx(Drawer.Section, { id: "r-a", title: "G\u00E9n\u00E9ral", children: _jsx(PropertyRow, { label: "Nom", value: "Atlas" }) }), _jsx(Drawer.Section, { id: "r-b", title: "\u00C9quipe", children: _jsx(PropertyRow, { label: "Responsable", value: "Camille Martin" }) }), _jsx(Drawer.Section, { id: "r-c", title: "Historique", children: _jsx(PropertyRow, { label: "Cr\u00E9\u00E9 le", value: "2 d\u00E9cembre" }) })] }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Tout replier" }));
        for (const name of ["Général", "Équipe", "Historique"])
            await expect(c.getByRole("button", { name })).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(c.getByRole("button", { name: "Tout déplier" }));
        await expect(c.getByRole("button", { name: "Historique" })).toHaveAttribute("aria-expanded", "true");
    },
};
const autoSaveDrawer = fn();
/** Enregistrement automatique (D-511) : l'état en haut du panneau, sans pied. */
export const EnregistrementAutomatique = {
    beforeEach: () => {
        autoSaveDrawer.mockClear();
    },
    render: () => (_jsx("div", { className: "w-[400px] border border-line", children: _jsx(Drawer, { form: { onSubmit: fn(), submitLabel: "Enregistrer", autosave: { onSave: autoSaveDrawer, delay: 200 } }, children: _jsx(Drawer.Section, { id: "a-general", title: "G\u00E9n\u00E9ral", children: _jsx(TextInput, { label: "Nom", defaultValue: "Atlas", isRequired: true }) }) }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryByRole("button", { name: "Enregistrer" })).toBeNull();
        await userEvent.type(c.getByRole("textbox", { name: /Nom/ }), " 2");
        await waitFor(() => expect(autoSaveDrawer).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(c.getByRole("status")).toHaveTextContent("Enregistré"));
    },
};
/** Avec un en-tête d'objet : « Tout replier » dans la ligne du titre, titre à la taille du nom de page (D-528, D-529). */
export const ToutReplierDansLEnTete = {
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.endsWith("detail:sections"))
                localStorage.removeItem(k);
    },
    render: () => (_jsx("div", { className: "w-[400px] border border-line", children: _jsx(Drawer, { header: { title: "Atlas", subtitle: "Projet" }, sections: [
                { id: "h-a", title: "Général", fields: [{ label: "Nom", value: "Atlas" }] },
                { id: "h-b", title: "Équipe", fields: [{ label: "Responsable", value: "Camille Martin" }] },
                { id: "h-c", title: "Historique", fields: [{ label: "Créé le", value: "2 décembre" }] },
            ] }) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const title = c.getByRole("heading", { name: "Atlas" });
        const collapse = c.getByRole("button", { name: "Tout replier" });
        // Même ligne que le titre : leurs boîtes se chevauchent verticalement.
        const t = title.getBoundingClientRect();
        const b = collapse.getBoundingClientRect();
        await expect(b.top).toBeLessThan(t.bottom);
        await userEvent.click(collapse);
        await expect(c.getByRole("button", { name: "Général" })).toHaveAttribute("aria-expanded", "false");
    },
};
