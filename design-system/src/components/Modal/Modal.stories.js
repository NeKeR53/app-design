import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Modal } from "./Modal";
import { useConfirm } from "./useConfirm";
import { Button } from "../Button/Button";
import { List } from "../List/List";
import { TextInput } from "../TextInput/TextInput";
import { X } from "../../icons";
const meta = {
    title: "Composants/Modal",
    component: Modal,
    parameters: { layout: "padded" },
};
export default meta;
const body = () => within(document.body);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* ---------- Exemples (données factices génériques) ---------- */
const fieldClass = "h-(--row-h) rounded-md border border-line-strong bg-surface px-2.5 font-sans text-md text-fg";
function Fields() {
    return (_jsxs(_Fragment, { children: [_jsxs("label", { className: "flex flex-col gap-1", children: [_jsx("span", { className: "font-medium", children: "Nom" }), _jsx("input", { className: fieldClass, placeholder: "Ex. Atelier d'automne" })] }), _jsxs("label", { className: "flex flex-col gap-1", children: [_jsx("span", { className: "font-medium", children: "Description" }), _jsx("textarea", { className: `${fieldClass} h-20 py-2` })] })] }));
}
function Rows({ n }) {
    return (_jsxs("table", { className: "w-full border-collapse", children: [_jsx("thead", { children: _jsx("tr", { children: ["Nom", "Responsable", "Échéance"].map((h) => (_jsx("th", { className: "border-b border-line px-2 py-1.5 text-left text-sm font-medium text-fg-3", children: h }, h))) }) }), _jsx("tbody", { children: Array.from({ length: n }, (_, i) => (_jsxs("tr", { children: [_jsxs("td", { className: "border-b border-line px-2 py-1.5", children: ["Projet import\u00E9 ", i + 1] }), _jsx("td", { className: "border-b border-line px-2 py-1.5", children: ["Camille Martin", "Sam Leroy", "Noa Petit"][i % 3] }), _jsxs("td", { className: "border-b border-line px-2 py-1.5", children: [(i % 28) + 1, "/12/2026"] })] }, i))) })] }));
}
/** Une modale ouverte par un bouton, avec Annuler et une action. */
function Demo({ size = "md", label = "Nouveau projet", title = "Nouveau projet", description = "Il sera visible par toute l'équipe.", children = _jsx(Fields, {}), busy = false, defaultOpen = false, extra, }) {
    const [open, setOpen] = useState(defaultOpen);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "primary", onPress: () => setOpen(true), children: label }), _jsx(Modal, { isOpen: open, onOpenChange: setOpen, title: title, description: description, size: size, isBusy: busy, footer: _jsxs(_Fragment, { children: [extra, _jsx(Button, { onPress: () => setOpen(false), isDisabled: busy, children: "Annuler" }), _jsx(Button, { variant: "primary", onPress: () => setOpen(false), isPending: busy, children: "Cr\u00E9er" })] }), children: children })] }));
}
async function openWith(canvasElement, name) {
    const trigger = within(canvasElement).getByRole("button", { name });
    await userEvent.click(trigger);
    const dialog = await waitFor(() => body().getByRole("dialog"));
    return { trigger, dialog };
}
/* ---------- Stories d'apparence ---------- */
export const ParDefaut = { render: () => _jsx(Demo, { defaultOpen: true }) };
/** Les quatre tailles (D-120) ; sur mobile, centrée ou plein écran (D-121). `xl` reçoit un gabarit, sans marge. */
export const Tailles = {
    render: () => {
        const [size, setSize] = useState(null);
        return (_jsxs("div", { className: "flex gap-2", children: [["sm", "md", "lg", "xl"].map((s) => (_jsx(Button, { onPress: () => setSize(s), children: `Taille ${s}` }, s))), _jsx(Modal, { isOpen: size !== null, onOpenChange: () => setSize(null), title: size === "xl" ? "Réglages" : `Taille ${size}`, size: size ?? "md", ...(size === "xl" ? {} : { footer: _jsx(Button, { onPress: () => setSize(null), children: "Fermer" }) }), children: size === "xl" ? (_jsxs("div", { className: "grid h-full grid-cols-[220px_1fr]", children: [_jsx("nav", { className: "border-r border-line bg-surface-side p-2 text-fg-2", children: "G\u00E9n\u00E9ral \u00B7 Apparence \u00B7 Notifications" }), _jsx("div", { className: "p-(--dlg-pad)", children: "Lignes de r\u00E9glage (SettingsPage, D-015)." })] })) : size === "lg" ? (_jsx(Rows, { n: 6 })) : (_jsx("p", { className: "m-0", children: "Contenu d'exemple." })) })] }));
    },
    play: async ({ canvasElement }) => {
        const widths = { sm: 400, md: 560, lg: 800 };
        for (const [s, w] of Object.entries(widths)) {
            await userEvent.click(within(canvasElement).getByRole("button", { name: `Taille ${s}` }));
            const dialog = await waitFor(() => body().getByRole("dialog"));
            // offsetWidth : mesure sans le zoom d'ouverture (97 %).
            const width = dialog.parentElement.offsetWidth;
            // Mobile (D-121) : sm et md sur toute la largeur moins 16 px de marge, lg en plein écran.
            const vw = window.innerWidth;
            const expected = vw < 641 ? (s === "lg" ? vw : vw - 32) : Math.min(w, vw - 64);
            await expect(width).toBe(expected);
            await userEvent.keyboard("{Escape}");
            await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        }
    },
};
/** Sur mobile (≤ 640 px) : `sm` et `md` centrées, `lg` et `xl` en plein écran (D-121). Choisir un format mobile dans la barre de Storybook. */
export const Mobile = {
    render: () => _jsx(Demo, { size: "lg", title: "Aper\u00E7u de l'import", description: "24 lignes lues dans le fichier.", label: "Aper\u00E7u", defaultOpen: true, children: _jsx(Rows, { n: 24 }) }),
};
/* ---------- Stories de comportement ---------- */
/** Échap et le × ferment ; le focus revient au déclencheur (D-125). */
export const Echap = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const { trigger } = await openWith(canvasElement, "Nouveau projet");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(document.activeElement).toBe(trigger));
        await openWith(canvasElement, "Nouveau projet");
        await userEvent.click(body().getByRole("button", { name: "Fermer" }));
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(document.activeElement).toBe(trigger));
    },
};
/** Clic hors : ferme ; après une saisie, la modale reste ouverte (D-122). */
export const ClicHors = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const overlay = () => body().getByRole("dialog").parentElement.parentElement;
        await openWith(canvasElement, "Nouveau projet");
        await userEvent.click(overlay());
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await openWith(canvasElement, "Nouveau projet");
        await userEvent.type(body().getByLabelText("Nom"), "Atelier");
        await userEvent.click(overlay());
        await wait(300);
        await expect(body().getByRole("dialog")).toBeInTheDocument();
        await expect(body().getByLabelText("Nom")).toHaveValue("Atelier");
    },
};
/** Action en cours : ni Échap, ni clic hors, ni × ne ferment (D-122). */
export const Occupee = {
    render: () => _jsx(Demo, { busy: true, defaultOpen: true }),
    play: async () => {
        const dialog = await waitFor(() => body().getByRole("dialog"));
        await expect(dialog).toHaveAttribute("aria-busy", "true");
        await expect(body().getByRole("button", { name: "Fermer" })).toBeDisabled();
        await userEvent.keyboard("{Escape}");
        await wait(200);
        await expect(body().getByRole("dialog")).toBeInTheDocument();
    },
};
/** Focus sur le premier champ ; Tab et Maj+Tab restent dans la modale (D-125, D-008). */
export const FocusFormulaire = {
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        // Ouverte à la souris : la fenêtre a le focus, aucun champ n'est sélectionné d'avance (D-537).
        let { dialog } = await openWith(canvasElement, "Nouveau projet");
        await waitFor(() => expect(document.activeElement).toBe(dialog));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        // Ouverte au clavier : le premier champ, pour taper tout de suite (D-125).
        within(canvasElement).getByRole("button", { name: "Nouveau projet" }).focus();
        await userEvent.keyboard("{Enter}");
        dialog = await waitFor(() => body().getByRole("dialog"));
        await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByLabelText("Nom")));
        for (let i = 0; i < 6; i++) {
            await userEvent.tab();
            await expect(dialog.contains(document.activeElement)).toBe(true);
        }
        for (let i = 0; i < 6; i++) {
            await userEvent.tab({ shift: true });
            await expect(dialog.contains(document.activeElement)).toBe(true);
        }
    },
};
/** Sans champ : le focus va à la modale, pas au × (D-125). */
export const FocusModale = {
    render: () => _jsx(Demo, { title: "\u00C0 propos", description: "Version 2.4.0", label: "\u00C0 propos", children: _jsx("p", { className: "m-0", children: "Aucun champ ici." }) }),
    play: async ({ canvasElement }) => {
        const { dialog } = await openWith(canvasElement, "À propos");
        await waitFor(() => expect(document.activeElement).toBe(dialog));
    },
};
/** Traits seulement quand le corps défile (D-123). */
export const Defilement = {
    render: () => _jsx(Demo, { size: "lg", title: "Aper\u00E7u de l'import", description: "48 lignes lues dans le fichier.", label: "Aper\u00E7u", children: _jsx(Rows, { n: 48 }) }),
    play: async ({ canvasElement }) => {
        const { dialog } = await openWith(canvasElement, "Aperçu");
        const header = dialog.querySelector("header");
        const footer = dialog.querySelector("footer");
        const scroller = dialog.querySelector("[data-dialog-body]");
        await waitFor(() => expect(footer.className).toContain("border-t"));
        await expect(header.className).not.toContain("border-b");
        scroller.scrollTop = scroller.scrollHeight;
        scroller.dispatchEvent(new Event("scroll"));
        await waitFor(() => expect(header.className).toContain("border-b"));
        await waitFor(() => expect(footer.className).not.toContain("border-t"));
    },
};
/* ---------- Confirmation ---------- */
const onResult = fn();
function ConfirmDemo({ options, label = "Supprimer « Atelier »" }) {
    const confirm = useConfirm();
    const [result, setResult] = useState("—");
    return (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Button, { variant: "danger", onPress: async () => {
                    const ok = await confirm({
                        title: "Supprimer « Atelier » ?",
                        message: "Le projet et ses 12 tâches seront supprimés. Cette action est définitive.",
                        confirmLabel: "Supprimer",
                        ...options,
                    });
                    onResult(ok);
                    setResult(ok ? "confirmé" : "annulé");
                }, children: label }), _jsxs("span", { "data-testid": "result", children: ["R\u00E9sultat : ", result] })] }));
}
/** Focus sur Annuler ; Échap rend `false`, le bouton rend `true` (D-125, D-127). */
export const Confirmation = {
    render: () => _jsx(ConfirmDemo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
        const dialog = await waitFor(() => body().getByRole("alertdialog"));
        await expect(dialog).toHaveAccessibleName("Supprimer « Atelier » ?");
        await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Annuler" })));
        await expect(within(dialog).queryByRole("button", { name: "Fermer" })).toBeNull();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("annulé"));
        await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
        await userEvent.click(await waitFor(() => body().getByRole("button", { name: "Supprimer" })));
        await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("confirmé"));
        await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
    },
};
/** Une nouvelle demande annule la précédente (D-127). */
export const ConfirmationRemplacee = {
    render: () => {
        const confirm = useConfirm();
        const [log, setLog] = useState([]);
        const ask = (n) => confirm({ title: `Question ${n}`, confirmLabel: "Supprimer" }).then((ok) => setLog((l) => [...l, `${n}:${ok}`]));
        return (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Button, { onPress: () => {
                        void ask(1);
                        void ask(2);
                    }, children: "Deux demandes" }), _jsx("span", { "data-testid": "log", children: log.join(" ") })] }));
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Deux demandes" }));
        await waitFor(() => expect(c.getByTestId("log")).toHaveTextContent("1:false"));
        await expect(await waitFor(() => body().getByRole("alertdialog"))).toHaveAccessibleName("Question 2");
        await userEvent.click(body().getByRole("button", { name: "Supprimer" }));
        await waitFor(() => expect(c.getByTestId("log")).toHaveTextContent("1:false 2:true"));
    },
};
/** Action longue : chargement, fermeture bloquée, puis fermeture et `true` (D-128). */
export const ConfirmationLongue = {
    render: () => _jsx(ConfirmDemo, { options: { onConfirm: () => wait(600) } }),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
        const dialog = await waitFor(() => body().getByRole("alertdialog"));
        await userEvent.click(within(dialog).getByRole("button", { name: /Supprimer/ }));
        await waitFor(() => expect(dialog).toHaveAttribute("aria-busy", "true"));
        await expect(within(dialog).getByRole("button", { name: "Annuler" })).toBeDisabled();
        await userEvent.keyboard("{Escape}");
        await expect(body().getByRole("alertdialog")).toBeInTheDocument();
        await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("confirmé"), { timeout: 2000 });
        await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
    },
};
/** Échec : message sur place, bouton de nouveau actif (D-128). */
export const ConfirmationErreur = {
    render: () => (_jsx(ConfirmDemo, { options: {
            onConfirm: async () => {
                await wait(200);
                throw new Error("La suppression a échoué : le serveur ne répond pas.");
            },
        } })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Supprimer « Atelier »" }));
        const dialog = await waitFor(() => body().getByRole("alertdialog"));
        await userEvent.click(within(dialog).getByRole("button", { name: /Supprimer/ }));
        const alert = await waitFor(() => within(dialog).getByRole("alert"));
        await expect(alert).toHaveTextContent("le serveur ne répond pas");
        await expect(within(dialog).getByRole("button", { name: "Annuler" })).toBeEnabled();
        await waitFor(() => expect(dialog).not.toHaveAttribute("aria-busy"));
        await userEvent.click(within(dialog).getByRole("button", { name: "Annuler" }));
        await waitFor(() => expect(c.getByTestId("result")).toHaveTextContent("annulé"));
    },
};
/** Une confirmation au-dessus d'une modale : Échap ne ferme que la plus haute. */
export const Empilement = {
    render: () => {
        function Inner() {
            const confirm = useConfirm();
            return (_jsx(Demo, { size: "md", title: "R\u00E9glages de l'espace", description: "Espace \u00AB \u00C9quipe A \u00BB.", label: "R\u00E9glages de l'espace", extra: _jsx(Button, { variant: "danger", onPress: () => void confirm({ title: "Supprimer l'espace ?", confirmLabel: "Supprimer l'espace" }), children: "Supprimer l'espace" }), children: _jsx("p", { className: "m-0", children: "Nom, membres, droits." }) }));
        }
        return _jsx(Inner, {});
    },
    play: async ({ canvasElement }) => {
        await openWith(canvasElement, "Réglages de l'espace");
        await userEvent.click(body().getByRole("button", { name: "Supprimer l'espace" }));
        await waitFor(() => body().getByRole("alertdialog"));
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
        await expect(body().getByRole("dialog")).toBeInTheDocument();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    },
};
/* ---------- Focus de repli : le déclencheur a disparu ---------- */
const TICKETS = [
    { id: "vpn", title: "Accès au VPN" },
    { id: "ecran", title: "Écran qui scintille" },
    { id: "badges", title: "Commande de badges" },
];
function DeleteFromList() {
    const confirm = useConfirm();
    const [items, setItems] = useState(TICKETS);
    return (_jsx("main", { className: "max-w-[420px] font-sans text-md text-fg", children: _jsx(List, { label: "Demandes", items: items, itemActions: (it) => [
                {
                    icon: _jsx(X, {}),
                    label: "Supprimer",
                    onPress: async () => {
                        if (await confirm({ title: `Supprimer « ${it.title} » ?`, confirmLabel: "Supprimer" }))
                            setItems((all) => all.filter((x) => x.id !== it.id));
                    },
                },
            ] }) }));
}
async function deleteRow(title) {
    const row = body().getByRole("row", { name: new RegExp(title) });
    // Ligne choisie : ses actions s'affichent (D-066).
    await userEvent.click(row);
    await userEvent.click(await waitFor(() => within(row).getByRole("button", { name: "Supprimer" })));
    const dialog = await waitFor(() => body().getByRole("alertdialog"));
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }));
    await waitFor(() => expect(body().queryByRole("alertdialog")).toBeNull());
}
/**
 * Le déclencheur supprimé : le focus va à la ligne suivante, sinon à la précédente, sinon à la liste
 * (WAI-ARIA APG, Dialog). Jamais sur `body`.
 */
export const FocusApresSuppression = {
    render: () => _jsx(DeleteFromList, {}),
    play: async () => {
        await deleteRow("Écran qui scintille");
        await waitFor(() => expect(document.activeElement).toBe(body().getByRole("row", { name: /Commande de badges/ })));
        // Dernière ligne : la précédente.
        await deleteRow("Commande de badges");
        await waitFor(() => expect(document.activeElement).toBe(body().getByRole("row", { name: /Accès au VPN/ })));
        // Dernière ligne restante : la liste, ou à défaut `main`.
        await deleteRow("Accès au VPN");
        await waitFor(() => expect(document.activeElement?.matches("[role=grid], main")).toBe(true));
    },
};
/** `returnFocusTo` remplace le déclencheur à la fermeture. */
export const RetourDuFocus = {
    render: () => {
        const [open, setOpen] = useState(false);
        return (_jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { onPress: () => setOpen(true), children: "Ouvrir" }), _jsx("input", { "aria-label": "Recherche", className: fieldClass }), _jsx(Modal, { isOpen: open, onOpenChange: setOpen, title: "Filtres", returnFocusTo: () => document.querySelector("input[aria-label=Recherche]"), footer: _jsx(Button, { onPress: () => setOpen(false), children: "Fermer" }) })] }));
    },
    play: async ({ canvasElement }) => {
        await openWith(canvasElement, "Ouvrir");
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(within(canvasElement).getByRole("textbox", { name: "Recherche" })).toHaveFocus());
    },
};
function LogWindow() {
    const [open, setOpen] = useState(false);
    return (_jsxs("div", { className: "flex flex-col gap-3 p-4", children: [_jsx(Button, { onPress: () => setOpen(true), children: "Ouvrir le journal" }), _jsx(TextInput, { label: "Champ de la page" }), _jsx(Modal, { title: "Journal du d\u00E9ploiement", size: "md", isOpen: open, onOpenChange: setOpen, isMovable: true, isMaximizable: true, storageId: "story-journal", children: _jsx("p", { className: "m-0", children: "12:04 D\u00E9marrage\u2026" }) })] }));
}
/**
 * Fenêtre déplaçable (D-516) : non modale, sans fond ; l'en-tête se glisse, Alt+Maj+flèches la déplacent ;
 * « Agrandir » et double-clic ; Échap ferme, le focus revient au bouton.
 */
export const Deplacable = {
    beforeEach: () => {
        for (const k of Object.keys(localStorage))
            if (k.includes("story-journal"))
                localStorage.removeItem(k);
    },
    render: () => _jsx(LogWindow, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const opener = c.getByRole("button", { name: "Ouvrir le journal" });
        await userEvent.click(opener);
        const win = await waitFor(() => body().getByRole("dialog", { name: "Journal du déploiement" }));
        await expect(win).toHaveAttribute("aria-modal", "false");
        // Le reste de la page reste utilisable.
        await userEvent.click(c.getByRole("textbox", { name: /^Champ de la page/ }));
        await userEvent.keyboard("ok");
        await expect(c.getByRole("textbox", { name: /^Champ de la page/ })).toHaveValue("ok");
        // Au clavier : Alt+Maj+flèche droite déplace de 16 px.
        win.focus();
        const left = win.getBoundingClientRect().left;
        await userEvent.keyboard("{Alt>}{Shift>}{ArrowRight}{/Shift}{/Alt}");
        await waitFor(() => expect(Math.round(win.getBoundingClientRect().left - left)).toBe(16));
        // Agrandir, puis restaurer.
        await userEvent.click(within(win).getByRole("button", { name: "Agrandir" }));
        await waitFor(() => expect(win.getBoundingClientRect().width).toBeGreaterThan(window.innerWidth - 20));
        await userEvent.click(within(win).getByRole("button", { name: "Restaurer" }));
        win.focus();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(opener).toHaveFocus());
    },
};
function WorkModal() {
    const [open, setOpen] = useState(true);
    return (_jsx(Modal, { title: "Secrets du produit Atlas", size: "xl", isOpen: open, onOpenChange: setOpen, toolbar: _jsx(TextInput, { label: "Rechercher", hideLabel: true, placeholder: "Rechercher un secret" }), detail: _jsx("p", { className: "m-0 p-4", children: "D\u00E9tail du secret choisi" }), children: _jsx("p", { className: "m-0 p-4", children: "Liste des secrets" }) }));
}
/** Modale de travail (D-521) : barre d'outils sous le titre, panneau de détail de 360 px à droite. */
export const ModaleDeTravail = {
    render: () => _jsx(WorkModal, {}),
    play: async () => {
        const dlg = await waitFor(() => body().getByRole("dialog", { name: "Secrets du produit Atlas" }));
        await expect(within(dlg).getByRole("toolbar")).toContainElement(within(dlg).getByRole("textbox", { name: "Rechercher" }));
        const aside = within(dlg).getByRole("complementary", { name: "Panneau de détail" });
        // Largeur de mise en page : la fenêtre s'ouvre avec un léger zoom (socle-pop).
        await expect(aside.offsetWidth).toBe(360);
    },
};
