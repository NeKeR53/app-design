import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, within } from "storybook/test";
import { Separator } from "./Separator";
const meta = {
    title: "Composants/Separator",
    component: Separator,
    parameters: { layout: "padded" },
};
export default meta;
/** Trait `--line` de 1 px entre deux groupes (D-168). */
export const Horizontal = {
    render: () => (_jsxs("div", { className: "w-72 text-md text-fg", children: [_jsx("div", { children: "Groupe 1" }), _jsx(Separator, {}), _jsx("div", { children: "Groupe 2" })] })),
    play: async ({ canvasElement }) => {
        const sep = within(canvasElement).getByRole("separator");
        await expect(Math.round(sep.getBoundingClientRect().height)).toBe(1);
    },
};
/** Vertical, entre deux éléments d'une barre. */
export const Vertical = {
    render: () => (_jsxs("div", { className: "flex h-8 items-center gap-2 text-md text-fg", children: [_jsx("span", { children: "Projets" }), _jsx(Separator, { orientation: "vertical" }), _jsx("span", { className: "text-fg-3", children: "12 projets" })] })),
    play: async ({ canvasElement }) => {
        const sep = within(canvasElement).getByRole("separator");
        await expect(sep).toHaveAttribute("aria-orientation", "vertical");
        await expect(Math.round(sep.getBoundingClientRect().width)).toBe(1);
    },
};
