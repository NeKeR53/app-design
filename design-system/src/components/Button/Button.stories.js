import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "./Button";
import { ChevronLeft, Plus } from "../../icons";
const meta = {
    title: "Composants/Button",
    component: Button,
    parameters: { layout: "padded" },
    args: { children: "Enregistrer", onPress: fn() },
};
export default meta;
export const ParDefaut = {};
const VARIANTS = [
    ["primary", "Enregistrer"],
    ["secondary", "Annuler"],
    ["subtle", "Tous les projets"],
    ["danger", "Supprimer"],
];
/** Les quatre variantes (D-100 à D-104), dans chaque état et dans les deux tailles. */
export const Etats = {
    render: () => (_jsxs("div", { className: "grid grid-cols-[repeat(5,max-content)] items-center gap-x-6 gap-y-3 font-sans text-sm text-fg-2", children: [_jsx("span", {}), _jsx("span", { children: "Par d\u00E9faut" }), _jsx("span", { children: "Avec ic\u00F4ne" }), _jsx("span", { children: "D\u00E9sactiv\u00E9" }), _jsx("span", { children: "Petite (sm)" }), VARIANTS.map(([variant, label]) => (_jsxs("div", { className: "contents", children: [_jsx("span", { children: variant }), _jsx(Button, { variant: variant, children: label }), _jsx(Button, { variant: variant, icon: _jsx(Plus, {}), children: "Ajouter" }), _jsx(Button, { variant: variant, isDisabled: true, children: label }), _jsx(Button, { variant: variant, size: "sm", children: label })] }, variant)))] })),
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getAllByRole("button", { name: "Annuler" })[0];
        // Transition de couleur ≤ 120 ms (D-014).
        const ms = parseFloat(getComputedStyle(button).transitionDuration) * 1000;
        await expect(ms).toBeLessThanOrEqual(120);
    },
};
/** Un clic, Entrée ou Espace appelle onPress. */
export const Clavier = {
    play: async ({ canvasElement, args }) => {
        const button = within(canvasElement).getByRole("button", { name: "Enregistrer" });
        await userEvent.click(button);
        await userEvent.tab();
        await userEvent.tab({ shift: true });
        await expect(button).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await userEvent.keyboard(" ");
        await expect(args.onPress).toHaveBeenCalledTimes(3);
    },
};
/** Chargement (D-105) : la roue prend la place de l'icône, le libellé reste, les clics sont ignorés, le focus reste. */
export const Chargement = {
    render: (args) => {
        const [pending, setPending] = useState(false);
        return (_jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { ...args, variant: "primary", icon: _jsx(Plus, {}), isPending: pending, onPress: () => { args.onPress?.(); setPending(true); }, children: "Ajouter" }), _jsx(Button, { variant: "secondary", isPending: true, children: "Envoyer" })] }));
    },
    play: async ({ canvasElement, args }) => {
        const canvas = within(canvasElement);
        const button = canvas.getByRole("button", { name: /Ajouter/ });
        const width = button.getBoundingClientRect().width;
        await userEvent.click(button);
        await waitFor(() => expect(button).toHaveAttribute("data-pending", "true"));
        await expect(button).toHaveFocus();
        await expect(button).toHaveAttribute("aria-disabled", "true");
        await expect(button).toHaveTextContent("Ajouter");
        const bar = within(button).getByRole("progressbar", { name: "Chargement…" });
        // Case de 16 px, cercle `Spinner` de 14 px dans la couleur du bouton (D-105, D-360).
        await expect(bar.getBoundingClientRect().width).toBe(16);
        const ring = bar.querySelector("[data-spinner]");
        await expect(ring.offsetWidth).toBe(14); // taille avant rotation
        await expect(getComputedStyle(ring).color).toBe(getComputedStyle(button).color);
        // Avec une icône, la largeur ne change pas.
        await expect(button.getBoundingClientRect().width).toBe(width);
        await userEvent.click(button);
        await expect(args.onPress).toHaveBeenCalledTimes(1);
    },
};
/** Désactivé : aucune action. */
export const Desactive = {
    args: { isDisabled: true },
    play: async ({ canvasElement, args }) => {
        const button = within(canvasElement).getByRole("button");
        await userEvent.click(button, { pointerEventsCheck: 0 });
        await expect(args.onPress).not.toHaveBeenCalled();
    },
};
/** type="submit" envoie le formulaire, même hors du <form> avec `form` (pied de modale, de FormPage). */
export const Formulaire = {
    render: () => {
        const [sent, setSent] = useState(0);
        return (_jsxs("div", { className: "flex flex-col items-start gap-3 font-sans text-md text-fg", children: [_jsx("form", { id: "demo-form", onSubmit: (e) => { e.preventDefault(); setSent((n) => n + 1); }, children: _jsxs("label", { className: "flex flex-col gap-1 text-sm text-fg-2", children: ["Nom", _jsx("input", { name: "nom", defaultValue: "Projet Atlas", className: "h-(--row-h) rounded-md border border-line-strong bg-surface px-2 text-md text-fg" })] }) }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { children: "Annuler" }), _jsx(Button, { variant: "primary", type: "submit", form: "demo-form", children: "Enregistrer" })] }), _jsxs("output", { children: ["Envois : ", sent] })] }));
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await userEvent.click(canvas.getByRole("button", { name: "Enregistrer" }));
        await expect(canvas.getByText("Envois : 1")).toBeInTheDocument();
        await userEvent.click(canvas.getByRole("button", { name: "Annuler" }));
        await expect(canvas.getByText("Envois : 1")).toBeInTheDocument();
    },
};
/** Nom accessible plus précis : il commence par le libellé visible (WCAG 2.5.3). */
export const NomAccessible = {
    args: { children: "Approuver", "aria-label": "Approuver Projet Atlas", variant: "primary" },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).getByRole("button", { name: "Approuver Projet Atlas" })).toBeInTheDocument();
    },
};
/** Exemples de placement : pied de formulaire, retour discret, confirmation. */
export const EnSituation = {
    render: () => (_jsxs("div", { className: "flex w-[520px] flex-col gap-6 font-sans text-md text-fg", children: [_jsxs("div", { className: "flex items-center gap-2 border-t border-line pt-3", children: [_jsx("span", { className: "flex-1 text-sm text-fg-3", children: "Modifications non enregistr\u00E9es" }), _jsx(Button, { children: "Annuler" }), _jsx(Button, { variant: "primary", children: "Enregistrer" })] }), _jsx("div", { className: "flex gap-2", children: _jsx(Button, { variant: "subtle", icon: _jsx(ChevronLeft, {}), children: "Tous les projets" }) }), _jsxs("div", { className: "rounded-lg bg-surface-raised p-4 shadow-lg", children: [_jsx("p", { className: "m-0 mb-1 font-semibold", children: "Supprimer \u00AB Projet Atlas \u00BB ?" }), _jsx("p", { className: "m-0 mb-4 text-sm text-fg-2", children: "Cette action est d\u00E9finitive." }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx(Button, { autoFocus: true, children: "Annuler" }), _jsx(Button, { variant: "danger", children: "Supprimer" })] })] })] })),
};
/** Inactif avec une raison : focusable, un clic ne fait rien, la raison est la description et s'affiche au focus. */
export const InactifAvecRaison = {
    args: { children: "Publier", variant: "primary", disabledReason: "Complétez le titre pour publier.", type: "submit" },
    render: (args) => (_jsxs("form", { onSubmit: (e) => { e.preventDefault(); args.onPress?.(); }, className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Titre", className: "h-(--row-h) rounded-md border border-line-strong bg-surface px-2.5" }), _jsx(Button, { ...args })] })),
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        const button = c.getByRole("button", { name: "Publier" });
        await expect(button).toHaveAttribute("aria-disabled", "true");
        await expect(button).not.toHaveAttribute("disabled");
        await expect(button).toHaveAccessibleDescription("Complétez le titre pour publier.");
        await expect(getComputedStyle(button).opacity).toBe("0.4");
        // Tab atteint le bouton ; l'info-bulle donne la raison.
        await userEvent.click(c.getByRole("textbox", { name: "Titre" }));
        await userEvent.tab();
        await expect(button).toHaveFocus();
        const tip = await waitFor(() => within(document.body).getByRole("tooltip"));
        await expect(tip).toHaveTextContent("Complétez le titre pour publier.");
        // Ni Entrée, ni Espace, ni clic n'envoient le formulaire.
        await userEvent.keyboard("{Enter}");
        await userEvent.keyboard(" ");
        await userEvent.click(button);
        await expect(args.onPress).not.toHaveBeenCalled();
    },
};
/** Volet ouvert par un bouton : à la fermeture, l'app rend le focus au bouton par `buttonRef` (D-485). */
function Volet() {
    const opener = useRef(null);
    const [open, setOpen] = useState(false);
    const [anchor, setAnchor] = useState("");
    return (_jsxs("div", { className: "flex flex-col items-start gap-3", children: [_jsx(Button, { buttonRef: opener, icon: _jsx(Plus, {}), onPress: () => {
                    setAnchor(opener.current?.textContent ?? "");
                    setOpen(true);
                }, children: "Nouveau ticket" }), open && (_jsxs("section", { "aria-label": "Nouveau ticket", className: "flex items-center gap-2 rounded-md border border-line p-3", children: [_jsxs("span", { "data-testid": "anchor", children: ["Ouvert par : ", anchor] }), _jsx(Button, { autoFocus: true, onPress: () => {
                            setOpen(false);
                            opener.current?.focus();
                        }, children: "Fermer" })] }))] }));
}
/** Élément bouton pour l'app : ancre lue dans `onPress`, focus rendu à la fermeture (D-485). */
export const ReferenceDuBouton = {
    render: () => _jsx(Volet, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const opener = c.getByRole("button", { name: "Nouveau ticket" });
        await userEvent.click(opener);
        // L'app a lu l'élément dans `onPress`.
        await expect(c.getByTestId("anchor")).toHaveTextContent("Ouvert par : Nouveau ticket");
        await waitFor(() => expect(c.getByRole("button", { name: "Fermer" })).toHaveFocus());
        await userEvent.keyboard("{Enter}");
        // Le volet fermé, le focus revient au bouton qui l'a ouvert.
        await waitFor(() => expect(opener).toHaveFocus());
        await expect(c.queryByRole("region", { name: "Nouveau ticket" })).toBeNull();
    },
};
