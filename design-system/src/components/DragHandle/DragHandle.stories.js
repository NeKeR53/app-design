import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { DragHandle } from "./DragHandle";
const meta = {
    title: "Composants/DragHandle",
    component: DragHandle,
};
export default meta;
const COLUMNS = ["À faire", "En cours", "Terminé"];
/**
 * Tableau à trois colonnes : la carte se saisit par sa poignée. Au clavier, Espace saisit, les flèches choisissent la
 * colonne, Entrée dépose, Échap annule ; chaque étape est annoncée. À la souris, l'app suit le pointeur (D-492).
 */
function Board({ onDropped }) {
    const [column, setColumn] = useState(0);
    const [target, setTarget] = useState(null);
    const [dragging, setDragging] = useState(false);
    const start = useRef(0);
    const move = (d) => {
        const from = target ?? column;
        const next = Math.max(0, Math.min(COLUMNS.length - 1, from + (d === "right" ? 1 : d === "left" ? -1 : 0)));
        setTarget(next);
        return `Colonne ${COLUMNS[next]}`;
    };
    // Glisser à la souris, piloté par l'app : la colonne suit le pointeur, par pas de 160 px.
    const onPointerDown = (e) => {
        start.current = e.clientX;
        setDragging(true);
        const onMoveWindow = (ev) => setTarget(Math.max(0, Math.min(2, column + Math.round((ev.clientX - start.current) / 160))));
        const onUp = (ev) => {
            const next = Math.max(0, Math.min(2, column + Math.round((ev.clientX - start.current) / 160)));
            setColumn(next);
            setTarget(null);
            setDragging(false);
            onDropped(COLUMNS[next]);
            window.removeEventListener("pointermove", onMoveWindow);
            window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMoveWindow);
        window.addEventListener("pointerup", onUp);
    };
    return (_jsx("div", { className: "flex gap-4", children: COLUMNS.map((title, i) => (_jsxs("section", { "aria-label": title, className: `flex w-40 flex-col gap-2 rounded-md border p-2 ${target === i ? "border-accent" : "border-line"}`, children: [_jsx("h3", { className: "m-0 text-sm text-fg-3", children: title }), column === i && (_jsxs("article", { "aria-label": "PROJ-12 Corriger l'export", className: "flex items-center gap-2 rounded-md border border-line bg-surface p-2", children: [_jsx("span", { className: "flex-1 text-sm", children: "PROJ-12" }), _jsx(DragHandle, { label: "D\u00E9placer PROJ-12", isLifted: dragging, onPointerDown: onPointerDown, onMove: move, onDrop: () => {
                                const next = target ?? column;
                                setColumn(next);
                                setTarget(null);
                                onDropped(COLUMNS[next]);
                                return `Déposé dans ${COLUMNS[next]}`;
                            }, onCancel: () => setTarget(null) })] }))] }, title))) }));
}
const dropped = fn();
export const ParDefaut = { render: () => _jsx(Board, { onDropped: () => { } }) };
/** Au clavier : Espace saisit, flèches, Entrée dépose ; Échap annule ; chaque étape est annoncée (D-492). */
export const AuClavier = {
    render: () => _jsx(Board, { onDropped: dropped }),
    play: async ({ canvasElement }) => {
        dropped.mockClear();
        const c = within(canvasElement);
        const handle = c.getByRole("button", { name: "Déplacer PROJ-12" });
        const status = () => c.getByRole("status");
        await expect(handle).toHaveAccessibleDescription("Espace pour saisir, flèches pour déplacer, Entrée pour déposer, Échap pour annuler");
        await expect(handle).toHaveAttribute("aria-pressed", "false");
        await expect(handle).toHaveAttribute("data-drag-handle");
        handle.focus();
        // Avant d'être saisie, une flèche ne fait rien.
        await userEvent.keyboard("{ArrowRight}");
        await expect(status()).toHaveTextContent("");
        await userEvent.keyboard(" ");
        await expect(handle).toHaveAttribute("aria-pressed", "true");
        await expect(status()).toHaveTextContent("Saisi.");
        await userEvent.keyboard("{ArrowRight}");
        await expect(status()).toHaveTextContent("Colonne En cours");
        await userEvent.keyboard("{Escape}");
        await expect(status()).toHaveTextContent("Déplacement annulé.");
        await expect(dropped).not.toHaveBeenCalled();
        await expect(within(c.getByRole("region", { name: "À faire" })).getByRole("button", { name: "Déplacer PROJ-12" })).toHaveFocus();
        // Saisir, deux flèches, Entrée : déposé dans la dernière colonne, annoncé par l'app.
        await userEvent.keyboard(" {ArrowRight}{ArrowRight}{Enter}");
        await expect(dropped).toHaveBeenCalledWith("Terminé");
        const moved = within(c.getByRole("region", { name: "Terminé" })).getByRole("button", { name: "Déplacer PROJ-12" });
        await expect(moved).toHaveAttribute("aria-pressed", "false");
        await expect(within(c.getByRole("region", { name: "Terminé" })).getByRole("status")).toHaveTextContent("");
    },
};
/** Sortir de la poignée pendant la saisie l'annule. */
export const SortieAnnule = {
    render: () => (_jsxs("div", { className: "flex flex-col items-start gap-3", children: [_jsx(Board, { onDropped: dropped }), _jsx("button", { type: "button", children: "Apr\u00E8s" })] })),
    play: async ({ canvasElement }) => {
        dropped.mockClear();
        const c = within(canvasElement);
        c.getByRole("button", { name: "Déplacer PROJ-12" }).focus();
        await userEvent.keyboard(" {ArrowRight}");
        await userEvent.tab();
        await expect(c.getByRole("button", { name: "Déplacer PROJ-12" })).toHaveAttribute("aria-pressed", "false");
        await expect(c.getByRole("status")).toHaveTextContent("Déplacement annulé.");
        await expect(dropped).not.toHaveBeenCalled();
    },
};
/** À la souris : la poignée appelle `onPointerDown` ; l'app suit le pointeur et la poignée paraît saisie (`isLifted`). */
export const ALaSouris = {
    render: () => _jsx(Board, { onDropped: dropped }),
    play: async ({ canvasElement }) => {
        dropped.mockClear();
        const c = within(canvasElement);
        const handle = c.getByRole("button", { name: "Déplacer PROJ-12" });
        await expect(getComputedStyle(handle).cursor).toBe("grab");
        const r = handle.getBoundingClientRect();
        const at = (x) => ({ bubbles: true, pointerId: 1, isPrimary: true, button: 0, clientX: x, clientY: r.top + 5 });
        handle.dispatchEvent(new PointerEvent("pointerdown", at(r.left + 5)));
        await waitFor(() => expect(handle).toHaveAttribute("aria-pressed", "true"));
        window.dispatchEvent(new PointerEvent("pointermove", at(r.left + 170)));
        window.dispatchEvent(new PointerEvent("pointerup", at(r.left + 170)));
        await waitFor(() => expect(dropped).toHaveBeenCalledWith("En cours"));
    },
};
/** Désactivée : ni focus, ni glisser. */
export const Desactivee = {
    render: () => _jsx(DragHandle, { label: "D\u00E9placer PROJ-12", isDisabled: true }),
    play: async ({ canvasElement }) => {
        const handle = within(canvasElement).getByRole("button", { name: "Déplacer PROJ-12" });
        await expect(handle).toBeDisabled();
        await userEvent.tab();
        await expect(handle).not.toHaveFocus();
    },
};
