import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Popover } from "./Popover";
import { IconButton } from "../IconButton/IconButton";
import { Button } from "../Button/Button";
import { TextInput } from "../TextInput/TextInput";
import { TextArea } from "../TextArea/TextArea";
import { DropdownMenu } from "../DropdownMenu/DropdownMenu";
import { Settings } from "../../icons";
const meta = {
    title: "Composants/Popover",
    component: Popover,
    parameters: { layout: "centered" },
};
export default meta;
const body = () => within(document.body);
const ShareIcon = () => (_jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: _jsx("path", { d: "M4 12v7h16v-7M12 3v12M7 8l5-5 5 5" }) }));
function SharePopover({ busy = false }) {
    const [open, setOpen] = useState(false);
    return (_jsx(Popover, { title: "Partager le projet", isOpen: open, onOpenChange: setOpen, isBusy: busy, trigger: _jsx(IconButton, { icon: _jsx(ShareIcon, {}), label: "Partager" }), children: _jsxs("div", { className: "flex flex-col gap-3", children: [_jsx(TextInput, { label: "Adresse e-mail", type: "email", isRequired: true }), _jsx(TextArea, { label: "Message" }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx(Button, { size: "sm", onPress: () => setOpen(false), children: "Annuler" }), _jsx(Button, { size: "sm", variant: "primary", onPress: () => setOpen(false), children: "Envoyer" })] })] }) }));
}
/** Volet ancré, titre et × ; focus sur le premier champ ; retour au bouton (D-328, D-329). */
export const ParDefaut = {
    render: () => _jsx(SharePopover, {}),
    play: async ({ canvasElement }) => {
        const trigger = within(canvasElement).getByRole("button", { name: "Partager" });
        await userEvent.click(trigger);
        const dialog = await waitFor(() => body().getByRole("dialog", { name: "Partager le projet" }));
        // Ouvert à la souris : le volet a le focus, pas le champ (D-537).
        await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
        await expect(within(dialog).getByRole("textbox", { name: /Adresse e-mail/ })).not.toHaveFocus();
        await expect(Math.round(dialog.closest(".socle-box").getBoundingClientRect().width)).toBe(360);
        await userEvent.click(within(dialog).getByRole("button", { name: "Fermer" }));
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(trigger).toHaveFocus());
    },
};
/** Clic à côté : ferme ; après une saisie, refusé (rebond) ; Échap ferme toujours (D-329). */
export const Fermeture = {
    render: () => (_jsxs("div", { className: "flex flex-col items-center gap-24", children: [_jsx(SharePopover, {}), _jsx("p", { children: "\u00C0 c\u00F4t\u00E9" })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Partager" }));
        await waitFor(() => body().getByRole("dialog"));
        await userEvent.click(c.getByText("À côté"));
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await userEvent.click(c.getByRole("button", { name: "Partager" }));
        const dialog = await waitFor(() => body().getByRole("dialog"));
        await userEvent.type(await waitFor(() => within(dialog).getByRole("textbox", { name: /Adresse e-mail/ })), "a@b.fr");
        await userEvent.click(c.getByText("À côté"));
        await expect(body().getByRole("dialog")).toBeVisible();
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
    },
};
/** Action en cours : rien ne ferme le volet, × désactivé (D-329). */
export const Occupe = {
    render: () => _jsx(SharePopover, { busy: true }),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Partager" }));
        const dialog = await waitFor(() => body().getByRole("dialog"));
        await expect(within(dialog).getByRole("button", { name: "Fermer" })).toBeDisabled();
        await userEvent.keyboard("{Escape}");
        await expect(body().getByRole("dialog")).toBeVisible();
    },
};
/** Sans titre : nom accessible par `label`, sans × ; largeur `sm`. */
export const SansTitre = {
    render: () => (_jsx(Popover, { label: "R\u00E9glages rapides", width: "sm", trigger: _jsx(IconButton, { icon: _jsx(Settings, {}), label: "R\u00E9glages rapides" }), children: _jsx("p", { className: "m-0 text-fg-2", children: "Le contenu peut \u00EAtre du texte, des champs ou une liste courte." }) })),
    play: async ({ canvasElement }) => {
        await userEvent.click(within(canvasElement).getByRole("button", { name: "Réglages rapides" }));
        const dialog = await waitFor(() => body().getByRole("dialog", { name: "Réglages rapides" }));
        await expect(within(dialog).queryByRole("button", { name: "Fermer" })).toBeNull();
        await userEvent.keyboard("{Escape}");
    },
};
/** À droite d'un bouton de la sidebar (`right start`). */
export const ADroite = {
    render: () => (_jsx(Popover, { label: "Filtres", placement: "right start", width: "lg", trigger: _jsx(Button, { children: "Filtres" }), children: _jsx("p", { className: "m-0 text-fg-2", children: "Volet de 440 px, align\u00E9 sur le haut du bouton." }) })),
};
/** Fenêtre de l'app en <dialog> natif (showModal) : un volet et un menu ouverts depuis lui. */
function DialogNatif() {
    const ref = useRef(null);
    return (_jsxs(_Fragment, { children: [_jsx(Button, { onPress: () => ref.current?.showModal(), children: "Ouvrir le dialog" }), _jsx("dialog", { ref: ref, "aria-label": "Secrets du composant", className: "m-auto rounded-lg border border-line bg-surface p-4 text-fg", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(SharePopover, {}), _jsxs(DropdownMenu, { label: "Actions du secret", trigger: _jsx(Button, { children: "Actions" }), children: [_jsx(DropdownMenu.Item, { label: "Copier" }), _jsx(DropdownMenu.Item, { label: "R\u00E9v\u00E9ler" })] })] }) })] }));
}
/** Volet et menu ouverts depuis un <dialog> modal : dans ce dialog, au-dessus, utilisables ; Échap ne ferme qu'eux (D-486). */
export const DansUnDialogNatif = {
    render: () => _jsx(DialogNatif, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Ouvrir le dialog" }));
        const native = canvasElement.querySelector("dialog");
        await waitFor(() => expect(native.matches(":modal")).toBe(true));
        // Volet : dans le dialog, au premier plan, son champ prend le focus et la saisie (pas inerte).
        await userEvent.click(within(native).getByRole("button", { name: "Partager" }));
        const panel = await waitFor(() => body().getByRole("dialog", { name: "Partager le projet" }));
        await expect(native.contains(panel)).toBe(true);
        const field = within(panel).getByRole("textbox", { name: /Adresse e-mail/ });
        await userEvent.type(field, "a@b.fr");
        await expect(field).toHaveValue("a@b.fr");
        const r = field.getBoundingClientRect();
        await expect(field.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))).toBe(true);
        // Échap ferme le volet ; la touche est annulée : le dialog ne reçoit pas de demande de fermeture.
        // (Les touches de test ne ferment pas un dialog : on lit l'annulation de l'événement, comme le navigateur.)
        const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        await expect(field.dispatchEvent(escape)).toBe(false);
        await waitFor(() => expect(body().queryByRole("dialog", { name: "Partager le projet" })).toBeNull());
        await expect(native.open).toBe(true);
        // Menu : dans le dialog, un clic choisit.
        await userEvent.click(within(native).getByRole("button", { name: "Actions" }));
        const menu = await waitFor(() => body().getByRole("menu"));
        await expect(native.contains(menu)).toBe(true);
        await userEvent.click(within(menu).getByRole("menuitem", { name: "Révéler" }));
        await waitFor(() => expect(body().queryByRole("menu")).toBeNull());
        await expect(native.open).toBe(true);
        native.close();
    },
};
function AnchoredPopover() {
    const anchor = useRef(null);
    const [open, setOpen] = useState(false);
    return (_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(IconButton, { icon: _jsx(Settings, {}), label: "R\u00E9glages rapides", buttonRef: anchor, onPress: () => setOpen((v) => !v) }), _jsx(Button, { size: "sm", onPress: () => setOpen(true), children: "Ouvrir depuis ailleurs" }), _jsx(Popover, { title: "R\u00E9glages rapides", subtitle: "Projet Atlas", width: "lg", anchorRef: anchor, isOpen: open, onOpenChange: setOpen, children: _jsx(TextInput, { label: "Nom affich\u00E9" }) })] }));
}
/** Ancre sans bouton (D-515) : le volet s'ouvre sous un bouton existant, même ouvert d'ailleurs ; fermé, le focus revient à l'ancre. */
export const AncreExistante = {
    render: () => _jsx(AnchoredPopover, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await userEvent.click(c.getByRole("button", { name: "Ouvrir depuis ailleurs" }));
        const dialog = await waitFor(() => body().getByRole("dialog", { name: "Réglages rapides" }));
        await expect(dialog).toHaveTextContent("Projet Atlas");
        await expect(Math.round(dialog.closest(".socle-box").getBoundingClientRect().width)).toBe(440);
        const anchor = c.getByRole("button", { name: "Réglages rapides" });
        await expect(dialog.closest(".socle-box").getBoundingClientRect().top).toBeGreaterThanOrEqual(anchor.getBoundingClientRect().bottom);
        await userEvent.keyboard("{Escape}");
        await waitFor(() => expect(body().queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(anchor).toHaveFocus());
    },
};
