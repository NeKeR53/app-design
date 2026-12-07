import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ErrorBoundary } from "./ErrorBoundary";
import { Button } from "../Button/Button";
const meta = {
    title: "Composants/ErrorBoundary",
    component: ErrorBoundary,
    parameters: { layout: "padded" },
};
export default meta;
let broken = true;
function Chart() {
    if (broken)
        throw new TypeError("valeur métier à ne pas montrer");
    return _jsx("p", { className: "m-0", children: "Graphique d'activit\u00E9" });
}
const onError = fn();
function Demo() {
    const [key, setKey] = useState("a");
    return (_jsxs("div", { className: "flex max-w-lg flex-col gap-3", children: [_jsx("p", { className: "m-0", children: "Reste de la page : toujours affich\u00E9." }), _jsx(ErrorBoundary, { resetKey: key, onError: onError, children: _jsx(Chart, {}) }), _jsx(Button, { onPress: () => setKey((k) => (k === "a" ? "b" : "a")), children: "Autre \u00E9l\u00E9ment" })] }));
}
/**
 * Un bloc qui plante (D-501) : alerte danger, « Réessayer », détails repliés sans le message de l'erreur ;
 * le reste de la page reste là ; `onError` reçoit l'erreur pour le rapport de l'app.
 */
export const BlocEnErreur = {
    beforeEach: () => {
        broken = true;
        onError.mockClear();
    },
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("Reste de la page : toujours affiché.")).toBeVisible();
        await expect(c.getByText("Cette vue ne peut pas être affichée.")).toBeVisible();
        await expect(canvasElement).not.toHaveTextContent("valeur métier");
        await expect(onError).toHaveBeenCalledTimes(1);
        await expect(c.getByText(/^TypeError ‹ Chart/)).toBeInTheDocument();
        broken = false;
        await userEvent.click(c.getByRole("button", { name: "Réessayer" }));
        await expect(c.getByText("Graphique d'activité")).toBeVisible();
    },
};
/** Une nouvelle `resetKey` réaffiche le bloc, sans clic. */
export const RemiseAZero = {
    beforeEach: () => {
        broken = true;
    },
    render: () => _jsx(Demo, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        await expect(c.getByText("Cette vue ne peut pas être affichée.")).toBeVisible();
        broken = false;
        await userEvent.click(c.getByRole("button", { name: "Autre élément" }));
        await expect(c.getByText("Graphique d'activité")).toBeVisible();
    },
};
