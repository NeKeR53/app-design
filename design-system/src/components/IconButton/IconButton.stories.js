import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "./IconButton";
import { ListDetail, PanelLeft, Search, Settings, X } from "../../icons";
const meta = {
    title: "Composants/IconButton",
    component: IconButton,
    parameters: { layout: "padded" },
    args: { icon: _jsx(Search, {}), label: "Rechercher", shortcut: "Mod+K", onPress: fn() },
};
export default meta;
const body = () => within(document.body);
export const ParDefaut = {};
/** Tous les états, côte à côte. */
export const Etats = {
    render: () => (_jsxs("div", { className: "flex items-center gap-0.5", children: [_jsx(IconButton, { icon: _jsx(PanelLeft, {}), label: "Replier la sidebar", shortcut: "Mod+B" }), _jsx(IconButton, { icon: _jsx(ListDetail, {}), label: "Panneau de d\u00E9tail", isSelected: true, onChange: () => { } }), _jsx(IconButton, { icon: _jsx(Settings, {}), label: "R\u00E9glages" }), _jsx(IconButton, { icon: _jsx(X, {}), label: "Fermer", isDisabled: true })] })),
};
/** L'info-bulle reprend le libellé et le raccourci (D-031, D-032). */
export const InfoBulle = {
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Rechercher" });
        await expect(button).toHaveAttribute("aria-keyshortcuts");
        await userEvent.tab();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await expect(tip.textContent).toMatch(/Rechercher(⌘K|Ctrl\+K)/);
    },
};
/** Sans raccourci, l'info-bulle répète le nom : elle n'est pas reliée en description, le nom n'est pas lu deux fois. */
export const InfoBulleSansDoublon = {
    render: () => _jsx(IconButton, { icon: _jsx(Settings, {}), label: "R\u00E9glages" }),
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Réglages" });
        await userEvent.tab();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await expect(tip).toHaveTextContent("Réglages");
        await expect(button.getAttribute("aria-describedby") ?? "").not.toContain(tip.id);
        await expect(button).toHaveAccessibleDescription("");
    },
};
/** Avec un raccourci, l'info-bulle ajoute une information : elle reste la description du bouton. */
export const InfoBulleRaccourci = {
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Rechercher" });
        await userEvent.tab();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await expect(button.getAttribute("aria-describedby")).toContain(tip.id);
    },
};
/** Bascule : un clic inverse l'état et met à jour aria-pressed (D-034). */
export const Bascule = {
    render: () => {
        const [on, setOn] = useState(true);
        return _jsx(IconButton, { icon: _jsx(ListDetail, {}), label: "Panneau de d\u00E9tail", isSelected: on, onChange: setOn });
    },
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Panneau de détail" });
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-pressed", "false");
    },
};
/** Désactivé : ni action, ni info-bulle. */
export const Desactive = {
    args: { isDisabled: true },
    play: async ({ canvasElement, args }) => {
        const button = within(canvasElement).getByRole("button");
        await userEvent.click(button, { pointerEventsCheck: 0 });
        await expect(args.onPress).not.toHaveBeenCalled();
        await userEvent.hover(button, { pointerEventsCheck: 0 });
        await new Promise((r) => setTimeout(r, 700));
        await expect(body().queryByRole("tooltip")).toBeNull();
    },
};
/** Icône de l'app (D-011), ici « actualiser ». */
const RefreshIcon = () => (_jsx("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" }) }));
/** Chargement (D-107) : l'icône devient une roue, les clics sont ignorés, le focus et l'info-bulle restent. */
export const Chargement = {
    render: (args) => {
        const [pending, setPending] = useState(false);
        return _jsx(IconButton, { icon: _jsx(RefreshIcon, {}), label: "Actualiser", shortcut: "F5", isPending: pending, onPress: () => { args.onPress?.(); setPending(true); } });
    },
    play: async ({ canvasElement, args }) => {
        const button = within(canvasElement).getByRole("button", { name: /Actualiser/ });
        await userEvent.click(button);
        await waitFor(() => expect(button).toHaveAttribute("data-pending", "true"));
        await expect(button).toHaveFocus();
        await expect(within(button).getByRole("progressbar", { name: "Chargement…" })).toBeInTheDocument();
        await userEvent.click(button);
        await expect(args.onPress).toHaveBeenCalledTimes(1);
        // Un clic ferme l'info-bulle ; elle revient au survol suivant.
        await userEvent.unhover(button);
        await userEvent.hover(button);
        await waitFor(() => expect(body().getByRole("tooltip")).toHaveTextContent("Actualiser"), { timeout: 1500 });
    },
};
/** Inactif avec une raison : le nom reste `label`, la raison est la description ; focusable, sans action. */
export const InactifAvecRaison = {
    render: (args) => _jsx(IconButton, { icon: _jsx(Settings, {}), label: "R\u00E9glages", disabledReason: "R\u00E9serv\u00E9 aux administrateurs.", ...(args.onPress ? { onPress: args.onPress } : {}) }),
    play: async ({ canvasElement, args }) => {
        const button = within(canvasElement).getByRole("button", { name: "Réglages" });
        await expect(button).toHaveAttribute("aria-disabled", "true");
        await expect(button).toHaveAccessibleDescription("Réservé aux administrateurs.");
        await userEvent.tab();
        await expect(button).toHaveFocus();
        const tip = await waitFor(() => body().getByRole("tooltip"));
        await expect(tip).toHaveTextContent("Réglages");
        await expect(tip).toHaveTextContent("Réservé aux administrateurs.");
        await userEvent.keyboard("{Enter}");
        await userEvent.click(button);
        await expect(args.onPress).not.toHaveBeenCalled();
    },
};
/** Survol (D-476) : fond `--hover` et icône en couleur d'accent du thème. */
export const SurvolAccent = {
    play: async ({ canvasElement }) => {
        const button = within(canvasElement).getByRole("button", { name: "Rechercher" });
        await userEvent.hover(button);
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim();
        const probe = document.createElement("span");
        probe.style.color = accent;
        document.body.appendChild(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        await waitFor(() => expect(getComputedStyle(button).color).toBe(expected));
    },
};
/** Volet des secrets ouvert depuis une carte : le bouton est l'ancre et reçoit le focus à la fermeture (D-485). */
function Carte() {
    const opener = useRef(null);
    const [open, setOpen] = useState(false);
    const close = () => {
        setOpen(false);
        opener.current?.focus();
    };
    return (_jsxs("div", { className: "flex flex-col items-start gap-3", children: [_jsxs("div", { className: "flex items-center gap-2 rounded-md border border-line px-3 py-1", children: [_jsx("span", { children: "api-commandes" }), _jsx(IconButton, { buttonRef: opener, icon: _jsx(Settings, {}), label: "Secrets de api-commandes", shortcut: "Mod+J", onPress: () => setOpen(true) })] }), open && (_jsxs("section", { "aria-label": "Secrets de api-commandes", className: "flex items-center gap-2 rounded-md border border-line p-3", children: [_jsx("output", { "data-testid": "tag", children: opener.current?.tagName }), _jsx(IconButton, { icon: _jsx(X, {}), label: "Fermer le volet", onPress: close })] }))] }));
}
/** Élément bouton pour l'app (`buttonRef`), gardé à côté de l'info-bulle et de son raccourci (D-485). */
export const ReferenceDuBouton = {
    render: () => _jsx(Carte, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const opener = c.getByRole("button", { name: "Secrets de api-commandes" });
        // Le raccourci reste posé sur l'élément : la référence de l'info-bulle et celle de l'app coexistent.
        await expect(opener).toHaveAttribute("aria-keyshortcuts");
        await userEvent.click(opener);
        await expect(c.getByTestId("tag")).toHaveTextContent("BUTTON");
        await userEvent.click(c.getByRole("button", { name: "Fermer le volet" }));
        await waitFor(() => expect(opener).toHaveFocus());
        await expect(c.queryByRole("region", { name: "Secrets de api-commandes" })).toBeNull();
    },
};
