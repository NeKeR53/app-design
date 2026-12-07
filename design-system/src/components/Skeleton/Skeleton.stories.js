import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { expect, waitFor, within } from "storybook/test";
import { Skeleton, SkeletonGroup } from "./Skeleton";
const meta = {
    title: "Composants/Skeleton",
    component: SkeletonGroup,
    parameters: { layout: "padded" },
};
export default meta;
const Row = ({ i }) => (_jsxs("div", { className: "flex items-center gap-3 border-b border-line py-2", children: [_jsx(Skeleton, { shape: "circle" }), _jsxs("div", { className: "flex flex-1 flex-col gap-2", children: [_jsx(Skeleton, { width: `${45 + i * 6}%` }), _jsx(Skeleton, { width: `${25 + i * 3}%` })] })] }));
/** Groupe nommé « Chargement… », affiché après 200 ms (D-165). */
export const ParDefaut = {
    render: () => (_jsx("div", { className: "w-96", children: _jsx(SkeletonGroup, { children: [0, 1, 2].map((i) => (_jsx(Row, { i: i }, i))) }) })),
    play: async ({ canvasElement }) => {
        const group = within(canvasElement).getByRole("status", { name: "Chargement…" });
        await expect(group).toHaveAttribute("aria-busy", "true");
        await expect(group.childElementCount).toBe(0);
        await waitFor(() => expect(group.childElementCount).toBe(3), { timeout: 1000 });
    },
};
/** Formes : ligne, cercle, bloc ; immobiles, en `--field` (D-165). */
export const Formes = {
    render: () => (_jsx(SkeletonGroup, { delay: 0, children: _jsxs("div", { className: "flex w-96 items-center gap-4", children: [_jsx(Skeleton, { width: 120 }), _jsx(Skeleton, { shape: "circle", width: 40 }), _jsx(Skeleton, { shape: "rect", width: 80, height: 48 })] }) })),
    play: async ({ canvasElement }) => {
        const shapes = canvasElement.querySelectorAll("i");
        await expect(shapes).toHaveLength(3);
        for (const s of shapes)
            await expect(getComputedStyle(s).animationName).toBe("none");
        await expect(Math.round(shapes[0].getBoundingClientRect().height)).toBe(10);
        await expect(Math.round(shapes[1].getBoundingClientRect().height)).toBe(40);
    },
};
