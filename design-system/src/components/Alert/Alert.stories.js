import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../Button/Button";
import { Link } from "../Link/Link";
import { Alert } from "./Alert";
const meta = {
    title: "Composants/Alert",
    component: Alert,
    parameters: { layout: "padded" },
    args: { tone: "warning", title: "Stock bas", children: "L'article A-12 sera épuisé dans 3 jours." },
    decorators: [(Story) => _jsx("div", { className: "max-w-[560px]", children: Story() })],
};
export default meta;
export const ParDefaut = {};
/** Quatre tons : carte neutre, seule l'icône prend la couleur du ton (D-355, D-151). */
export const Tons = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsx(Alert, { tone: "info", title: "Nouvelle version", children: "Les tarifs 2027 s'appliquent au 1er janvier." }), _jsx(Alert, { tone: "success", title: "Import termin\u00E9", children: "412 contacts ajout\u00E9s." }), _jsx(Alert, { tone: "warning", title: "Stock bas", children: "L'article A-12 sera \u00E9puis\u00E9 dans 3 jours." }), _jsx(Alert, { tone: "danger", title: "Synchronisation impossible", children: "Le serveur ne r\u00E9pond pas. Les modifications restent sur cet appareil." }), _jsx(Alert, { tone: "info", children: "Sans titre : une phrase suffit." })] })),
    play: async ({ canvasElement }) => {
        const cards = canvasElement.querySelectorAll("[data-tone]");
        await expect(cards).toHaveLength(5);
        // Même fond et même trait pour tous les tons : la couleur est sur l'icône.
        const bg = new Set(Array.from(cards, (c) => getComputedStyle(c).backgroundColor));
        const border = new Set(Array.from(cards, (c) => getComputedStyle(c).borderTopColor));
        await expect(bg.size).toBe(1);
        await expect(border.size).toBe(1);
        // Le ton est lu avant le titre.
        await expect(within(cards[3]).getByText("Erreur :", { exact: false })).toBeInTheDocument();
    },
};
/** Une action, en bouton secondaire `sm` ; un lien est permis dans le texte (D-355). */
export const AvecAction = {
    args: { action: { label: "Commander", onPress: fn() } },
    render: (args) => (_jsxs(Alert, { ...args, children: ["L'article A-12 sera \u00E9puis\u00E9 dans 3 jours. ", _jsx(Link, { href: "#stock", children: "Voir le stock" })] })),
    play: async ({ canvasElement, args }) => {
        const c = within(canvasElement);
        await expect(c.getByRole("link", { name: "Voir le stock" })).toBeVisible();
        await userEvent.click(c.getByRole("button", { name: "Commander" }));
        await expect(args.action?.onPress).toHaveBeenCalledTimes(1);
    },
};
function Dismissible() {
    const [open, setOpen] = useState(true);
    return open ? (_jsx(Alert, { tone: "info", title: "Nouvelle version", onDismiss: () => setOpen(false), children: "Les tarifs 2027 s'appliquent au 1er janvier." })) : (_jsx("output", { children: "Ferm\u00E9" }));
}
/** La croix n'existe que si l'app fournit `onDismiss` (D-355). */
export const Fermeture = {
    render: () => (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsx(Dismissible, {}), _jsx(Alert, { tone: "warning", title: "Sans onDismiss", children: "Pas de croix." })] })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const close = c.getAllByRole("button", { name: "Fermer le message" });
        await expect(close).toHaveLength(1);
        await userEvent.click(close[0]);
        await waitFor(() => expect(c.getByText("Fermé")).toBeVisible());
    },
};
/** Une erreur n'a pas de croix, même avec `onDismiss` : on la corrige, on ne la ferme pas (D-355). */
export const ErreurSansCroix = {
    args: { tone: "danger", title: "Paiement refusé", children: "La carte a expiré. Mettez à jour le moyen de paiement.", onDismiss: fn() },
    play: async ({ canvasElement }) => {
        await expect(within(canvasElement).queryByRole("button", { name: "Fermer le message" })).toBeNull();
    },
};
function AfterAction() {
    const [shown, setShown] = useState("none");
    return (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { onPress: () => setShown("success"), children: "V\u00E9rifier" }), _jsx(Button, { onPress: () => setShown("danger"), children: "Envoyer" })] }), shown === "success" && (_jsx(Alert, { tone: "success", title: "Adresse v\u00E9rifi\u00E9e", announce: true, children: "Le code postal correspond \u00E0 la ville." })), shown === "danger" && (_jsx(Alert, { tone: "danger", title: "Envoi impossible", announce: true, children: "Le fichier d\u00E9passe 10 Mo." })), _jsx(Alert, { tone: "info", title: "Pr\u00E9sent au chargement", children: "Un simple bloc, sans annonce." })] }));
}
/** Présente au chargement : un simple bloc. Après une action : annoncée, `status`, ou `alert` pour une erreur (D-355). */
export const Annonce = {
    render: () => _jsx(AfterAction, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.queryByRole("status")).toBeNull();
        await expect(c.queryByRole("alert")).toBeNull();
        await userEvent.click(c.getByRole("button", { name: "Vérifier" }));
        await waitFor(() => expect(c.getByRole("status")).toHaveTextContent("Adresse vérifiée"));
        await userEvent.click(c.getByRole("button", { name: "Envoyer" }));
        await waitFor(() => expect(c.getByRole("alert")).toHaveTextContent("Envoi impossible"));
        await expect(c.queryByRole("status")).toBeNull();
    },
};
